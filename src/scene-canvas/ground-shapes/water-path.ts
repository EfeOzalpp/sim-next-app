// Shared path sampling for independent puff emitters.
import { traceOpenPath } from "./shared/geometry";
import type { ResolvedGroundPoint } from "./types";

export interface Sample {
  x: number;
  y: number;
  // Local row height in pixels: the perspective scale at this point.
  rowH: number;
}

const SAMPLES_PER_SEGMENT = 16;
const sampled = new WeakMap<readonly ResolvedGroundPoint[], {
  rowHeights: readonly number[];
  top: number;
  bottom: number;
  line: Sample[];
}>();

// Reuse the ground outline's screen-space curves and rounded joins. The projected
// contour is static between layout changes; only its expanding copies animate.
export function sampleLine(path: readonly ResolvedGroundPoint[], y: (row: number) => number, rowHeights: readonly number[]): Sample[] {
  const top = y(0);
  const bottom = y(rowHeights.length);
  const cached = sampled.get(path);
  if (cached && cached.rowHeights === rowHeights && cached.top === top && cached.bottom === bottom) return cached.line;

  const rowTops = rowHeights.map((_, i) => y(i));
  const rowH = (screenY: number) => {
    let lo = 0;
    let hi = rowTops.length;
    while (lo < hi) {
      const mid = (lo + hi) >>> 1;
      if (rowTops[mid] <= screenY) lo = mid + 1;
      else hi = mid;
    }
    const i = Math.max(0, lo - 1);
    const height = rowHeights[i] ?? 1;
    const next = rowHeights[Math.min(rowHeights.length - 1, i + 1)] ?? height;
    const span = (rowTops[i + 1] ?? bottom) - (rowTops[i] ?? top);
    const t = span > 0 ? Math.max(0, Math.min(1, (screenY - (rowTops[i] ?? top)) / span)) : 0;
    return height + (next - height) * t;
  };
  const line: Sample[] = [];
  let current = { x: 0, y: 0 };
  const add = (x: number, py: number) => line.push({ x, y: py, rowH: rowH(py) });
  traceOpenPath(path, y, {
    moveTo(x, py) {
      current = { x, y: py };
      add(x, py);
    },
    lineTo(x, py) {
      const a = current;
      for (let i = 1; i <= SAMPLES_PER_SEGMENT; i++) {
        const t = i / SAMPLES_PER_SEGMENT;
        add(a.x + (x - a.x) * t, a.y + (py - a.y) * t);
      }
      current = { x, y: py };
    },
    quadraticCurveTo(cx, cy, x, py) {
      const a = current;
      for (let i = 1; i <= SAMPLES_PER_SEGMENT; i++) {
        const t = i / SAMPLES_PER_SEGMENT;
        const u = 1 - t;
        add(u * u * a.x + 2 * u * t * cx + t * t * x, u * u * a.y + 2 * u * t * cy + t * t * py);
      }
      current = { x, y: py };
    },
  }, true);
  sampled.set(path, { rowHeights, top, bottom, line });
  return line;
}

// Unit normals pointing to the left of travel, with duplicate samples skipped.
export function leftNormals(line: readonly Sample[]) {
  return line.map((point, i) => {
    let before = i - 1;
    let after = i + 1;
    while (before >= 0 && Math.hypot(line[before].x - point.x, line[before].y - point.y) < 1e-6) before--;
    while (after < line.length && Math.hypot(line[after].x - point.x, line[after].y - point.y) < 1e-6) after++;
    const a = line[Math.max(0, before)];
    const b = line[Math.min(line.length - 1, after)];
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const len = Math.hypot(dx, dy) || 1;
    return { x: dy / len, y: -dx / len };
  });
}

export function cumulativeLengths(line: readonly Sample[]) {
  const out = [0];
  for (let i = 1; i < line.length; i++) {
    out.push(out[i - 1] + Math.hypot(line[i].x - line[i - 1].x, line[i].y - line[i - 1].y));
  }
  return out;
}
