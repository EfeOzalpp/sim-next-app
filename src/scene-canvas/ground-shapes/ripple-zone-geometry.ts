import { buildOutline, traceOpenPath, type Pt } from "./shared/geometry";
import type { ResolvedGroundPoint, ResolvedRippleZone } from "./types";

export interface RippleZoneGeometry {
  // Open longitudinal curves at equal fractions across the water ribbon.
  levels: Pt[][][];
  banks: { left: Pt[][]; right: Pt[][] };
}

export const STAGES_PER_BAND = 48;
const prepared = new WeakMap<ResolvedRippleZone, {
  rows: readonly number[]; top: number; bottom: number; lines: number;
  geometry: RippleZoneGeometry;
}>();

function flattenOutline(path: readonly ResolvedGroundPoint[], y: (row: number) => number) {
  const polygon: Pt[] = [];
  let current: Pt = { x: 0, y: 0 };
  const { trace } = buildOutline(path, y);
  trace({
    moveTo(x: number, py: number) { current = { x, y: py }; polygon.push(current); },
    lineTo(x: number, py: number) { current = { x, y: py }; polygon.push(current); },
    quadraticCurveTo(cx: number, cy: number, x: number, py: number) {
      const a = current;
      for (let i = 1; i <= 48; i++) {
        const t = i / 48, u = 1 - t;
        polygon.push({ x: u * u * a.x + 2 * u * t * cx + t * t * x, y: u * u * a.y + 2 * u * t * cy + t * t * py });
      }
      current = { x, y: py };
    },
    closePath() {},
  } as CanvasPath);
  return polygon;
}

function sampleBank(path: readonly ResolvedGroundPoint[], y: (row: number) => number) {
  const points: Pt[] = [];
  let current: Pt = { x: 0, y: 0 };
  traceOpenPath(path, y, {
    moveTo(x, py) { current = { x, y: py }; points.push(current); },
    lineTo(x, py) { current = { x, y: py }; points.push(current); },
    quadraticCurveTo(cx, cy, x, py) {
      const a = current;
      for (let i = 1; i <= 48; i++) {
        const t = i / 48, u = 1 - t;
        points.push({ x: u * u * a.x + 2 * u * t * cx + t * t * x, y: u * u * a.y + 2 * u * t * cy + t * t * py });
      }
      current = { x, y: py };
    },
  }, true);
  if (points.length > 1 && points[0].y > points[points.length - 1].y) points.reverse();
  return points;
}

function resampleBank(points: Pt[], steps: number): Pt[] {
  const monotonic = points.every((point, i) => i === 0 || point.y >= points[i - 1].y);
  const distances = [0];
  for (let i = 1; i < points.length; i++) distances.push(distances[i - 1] + Math.hypot(points[i].x - points[i - 1].x, points[i].y - points[i - 1].y));
  const positions = monotonic ? points.map(point => point.y) : distances;
  let segment = 0;
  return Array.from({ length: steps + 1 }, (_, i) => {
    const at = positions[0] + (positions[positions.length - 1] - positions[0]) * i / steps;
    while (segment < points.length - 2 && positions[segment + 1] < at) segment++;
    const a = points[segment], b = points[segment + 1];
    const span = positions[segment + 1] - positions[segment];
    const k = span > 0 ? (at - positions[segment]) / span : 0;
    return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k };
  });
}

// A marker belongs to the arriving edge, just like `curve`. Splitting the
// cyclic outline at its two caps leaves only the two open side boundaries.
// Their own y ranges can differ: each wave endpoint then sits on the tilted
// cap, without borrowing that cap's angle as part of the wave's curvature.
function explicitRibbon(path: readonly ResolvedGroundPoint[], caps: number[], y: (row: number) => number, count: number): RippleZoneGeometry {
  const chain = (from: number, until: number) => {
    const points: ResolvedGroundPoint[] = [];
    for (let i = from; i !== until; i = (i + 1) % path.length) points.push(path[i]);
    return sampleBank(points, y);
  };
  const a = chain(caps[0], caps[1]), b = chain(caps[1], caps[0]);
  const empty = { levels: [], banks: { left: [], right: [] } };
  if (a.length < 2 || b.length < 2) return empty;
  const height = Math.max(a[a.length - 1].y - a[0].y, b[b.length - 1].y - b[0].y);
  if (!Number.isFinite(height) || height <= 1e-6) return empty;
  const steps = Math.max(2, Math.min(512, Math.ceil(height / 1.5)));
  const first = resampleBank(a, steps), second = resampleBank(b, steps);
  const meanX = (points: Pt[]) => points.reduce((sum, point) => sum + point.x, 0) / points.length;
  const [left, right] = meanX(first) <= meanX(second) ? [first, second] : [second, first];
  const levels = Array.from({ length: count }, (_, i) => {
    const k = i / (count - 1);
    return [left.map((p, j) => ({ x: p.x + (right[j].x - p.x) * k, y: p.y + (right[j].y - p.y) * k }))];
  });
  return { levels, banks: { left: [left], right: [right] } };
}

// Without explicit caps, scan across the channel at each screen y. Only the nonhorizontal sides
// contribute intersections: horizontal caps limit the domain without bending
// the waves back around them. Every wave blends the same two side curves.
export function buildRippleZoneGeometry(path: readonly ResolvedGroundPoint[], y: (row: number) => number, count: number): RippleZoneGeometry {
  const empty = { levels: [], banks: { left: [], right: [] } };
  if (path.length < 3 || count < 2) return empty;
  const caps = path.flatMap((point, i) => point.line === false ? [i] : []);
  if (caps.length > 0) {
    if (caps.length !== 2) return empty;
    return explicitRibbon(path, caps, y, count);
  }
  const polygon = flattenOutline(path, y);
  const top = Math.min(...polygon.map(p => p.y));
  const bottom = Math.max(...polygon.map(p => p.y));
  const height = bottom - top;
  if (!Number.isFinite(height) || height <= 1e-6) return empty;
  const steps = Math.max(2, Math.min(512, Math.ceil(height / 1.5)));
  const banks: { left: Pt[][]; right: Pt[][] } = { left: [], right: [] };
  let active: { left: Pt[]; right: Pt[] }[] = [];
  for (let row = 0; row <= steps; row++) {
    // Stay just inside cap endpoints so the half-open intersection rule keeps
    // both top and bottom spans, without including a horizontal cap itself.
    const py = top + Math.max(1e-7, Math.min(1 - 1e-7, row / steps)) * height;
    const crossings: number[] = [];
    for (let i = 0; i < polygon.length; i++) {
      const a = polygon[i], b = polygon[(i + 1) % polygon.length];
      if ((a.y > py) !== (b.y > py)) crossings.push(a.x + (py - a.y) * (b.x - a.x) / (b.y - a.y));
    }
    crossings.sort((a, b) => a - b);
    const spans: [number, number][] = [];
    for (let i = 0; i + 1 < crossings.length; i += 2) {
      if (crossings[i + 1] - crossings[i] > 1e-6) spans.push([crossings[i], crossings[i + 1]]);
    }
    // Split branches rather than drawing a line across a gap in a concave zone.
    if (active.length !== spans.length) {
      active = spans.map(() => {
        const left: Pt[] = [], right: Pt[] = [];
        banks.left.push(left); banks.right.push(right);
        return { left, right };
      });
    }
    for (let i = 0; i < spans.length; i++) {
      active[i].left.push({ x: spans[i][0], y: py });
      active[i].right.push({ x: spans[i][1], y: py });
    }
  }
  const levels = Array.from({ length: count }, (_, i) => {
    const k = i / (count - 1);
    return banks.left.map((left, branch) => left.map((a, j) => {
      const b = banks.right[branch][j];
      return { x: a.x + (b.x - a.x) * k, y: a.y };
    })).filter(points => points.length >= 2);
  });
  return { levels, banks };
}

export function prepareRippleZoneGeometry(zone: ResolvedRippleZone, y: (row: number) => number, rows: readonly number[]) {
  const top = y(0), bottom = y(rows.length);
  const cached = prepared.get(zone);
  if (cached && cached.rows === rows && cached.top === top && cached.bottom === bottom && cached.lines === zone.lines) return cached.geometry;
  const geometry = buildRippleZoneGeometry(zone.path, y, zone.lines * STAGES_PER_BAND + 1);
  prepared.set(zone, { rows, top, bottom, lines: zone.lines, geometry });
  return geometry;
}
