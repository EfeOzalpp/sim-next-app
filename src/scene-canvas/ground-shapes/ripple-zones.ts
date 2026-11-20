import { rgbaCss } from "../modifiers/index";
import type { ShapeCanvas } from "../shapes/types";
import { buildOutline, type Pt } from "./shared/geometry";
import { prepareRippleZoneGeometry, type RippleZoneGeometry } from "./ripple-zone-geometry";
import { rippleZoneLaneAt, rippleZoneLengthAlpha } from "./ripple-zone-timing";
import type { ResolvedRippleZone } from "./types";

interface CachedStroke { commands: Float64Array; top: number; bottom: number }
interface CachedZone { geometry: RippleZoneGeometry; outline: Path2D; levels: CachedStroke[] }
const prepared = new WeakMap<ResolvedRippleZone, CachedZone>();

function prepareStroke(contours: Pt[][]) {
  // Command layouts: move/line = opcode, x, y; quadratic = opcode, cx, cy, x, y.
  // Corresponding levels share topology, so all coordinates interpolate directly.
  const commands: number[] = [];
  let top = Infinity, bottom = -Infinity;
  for (const points of contours) {
    if (points.length < 2) continue;
    for (const point of points) { top = Math.min(top, point.y); bottom = Math.max(bottom, point.y); }
    commands.push(0, points[0].x, points[0].y);
    for (let i = 1; i < points.length - 1; i++) {
      const a = points[i], b = points[i + 1];
      commands.push(2, a.x, a.y, (a.x + b.x) / 2, (a.y + b.y) / 2);
    }
    const last = points[points.length - 1];
    commands.push(1, last.x, last.y);
  }
  return { commands: new Float64Array(commands), top, bottom };
}

function traceInterpolatedStroke(ctx: CanvasRenderingContext2D, from: CachedStroke, to: CachedStroke, mix: number) {
  const a = from.commands, b = to.commands;
  ctx.beginPath();
  let i = 0;
  while (i < a.length) {
    const command = a[i++];
    const x = a[i] + (b[i] - a[i]) * mix; i++;
    const y = a[i] + (b[i] - a[i]) * mix; i++;
    if (command === 2) {
      const endX = a[i] + (b[i] - a[i]) * mix; i++;
      const endY = a[i] + (b[i] - a[i]) * mix; i++;
      ctx.quadraticCurveTo(x, y, endX, endY);
    } else if (command === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
}

function prepare(zone: ResolvedRippleZone, y: (row: number) => number, rows: readonly number[]) {
  const geometry = prepareRippleZoneGeometry(zone, y, rows);
  const cached = prepared.get(zone);
  if (cached?.geometry === geometry) return cached;
  const outline = new Path2D();
  buildOutline(zone.path, y).trace(outline);
  const entry = { geometry, outline, levels: geometry.levels.map(prepareStroke) };
  prepared.set(zone, entry);
  return entry;
}

export function drawRippleZones(p: ShapeCanvas, zones: readonly ResolvedRippleZone[], y: (row: number) => number, rows: readonly number[], dark: boolean, time: number) {
  const ctx = p.drawingContext;
  for (const zone of zones) {
    if (zone.path.length < 3) continue;
    const cache = prepare(zone, y, rows);
    ctx.save();
    ctx.clip(cache.outline, "evenodd");
    if (zone.debugFill) {
      ctx.fillStyle = rgbaCss(zone.debugFill.color, zone.debugFill.alpha ?? 0.2);
      ctx.fill(cache.outline, "evenodd");
    }
    const color = dark ? zone.darkColor : zone.color;
    ctx.lineWidth = Math.max(0.5, zone.width / 100 * p.height);
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    const baseAlpha = ctx.globalAlpha;
    for (let n = 0; n < zone.lines && cache.levels.length; n++) {
      const position = Math.max(0, Math.min(1, rippleZoneLaneAt(zone, n, time))) * (cache.levels.length - 1);
      const level = Math.floor(position);
      const mix = position - level;
      const from = cache.levels[level], to = cache.levels[Math.min(level + 1, cache.levels.length - 1)];
      const top = from.top + (to.top - from.top) * mix;
      const bottom = from.bottom + (to.bottom - from.bottom) * mix;
      if (!Number.isFinite(top) || bottom <= top) continue;
      // Geometry preparation stays cached; only command coordinates and live
      // opacity interpolate per frame, with no new point arrays or Path2Ds.
      const gradient = ctx.createLinearGradient(0, top, 0, bottom);
      for (let i = 0; i <= 32; i++) {
        const along = i / 32;
        gradient.addColorStop(along, rgbaCss(color, rippleZoneLengthAlpha(zone, n, time, along)));
      }
      ctx.strokeStyle = gradient;
      ctx.globalAlpha = baseAlpha * zone.alpha;
      traceInterpolatedStroke(ctx, from, to, mix);
      ctx.stroke();
    }
    ctx.restore();
  }
}
