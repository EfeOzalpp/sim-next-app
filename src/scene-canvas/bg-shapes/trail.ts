// src/scene-canvas/bg-shapes/trail.ts

import type { BgShapeFrame } from "./types";

export interface TrailSpec {
  kind: "trail";
  // xK: canvas fraction; k: height above the horizon as a fraction of the sky (0 = horizon).
  points: readonly { xK: number; k: number }[];
  // Line width at the first and last point, as fractions of canvas height.
  widthK: readonly [number, number];
  color: string;
  alpha?: number;
}

const SAMPLES_PER_SEGMENT = 16;

// A tapering line smoothed through its points (quadratic curves through the midpoints).
export function drawTrail({ ctx, w, h, horizonY }: BgShapeFrame, spec: TrailSpec) {
  const pts = spec.points.map((p) => ({ x: p.xK * w, y: horizonY - p.k * horizonY }));
  if (pts.length < 2) return;

  const samples: { x: number; y: number }[] = [pts[0]];
  let from = pts[0];
  for (let i = 1; i < pts.length; i++) {
    const ctrl = pts[i];
    const to = i < pts.length - 1 ? { x: (pts[i].x + pts[i + 1].x) / 2, y: (pts[i].y + pts[i + 1].y) / 2 } : pts[i];
    const c = i < pts.length - 1 ? ctrl : { x: (from.x + to.x) / 2, y: (from.y + to.y) / 2 };
    for (let s = 1; s <= SAMPLES_PER_SEGMENT; s++) {
      const t = s / SAMPLES_PER_SEGMENT;
      const u = 1 - t;
      samples.push({ x: u * u * from.x + 2 * u * t * c.x + t * t * to.x, y: u * u * from.y + 2 * u * t * c.y + t * t * to.y });
    }
    from = to;
  }

  ctx.save();
  ctx.globalAlpha = spec.alpha ?? 1;
  ctx.strokeStyle = spec.color;
  ctx.lineCap = "round";
  for (let i = 1; i < samples.length; i++) {
    const k = i / (samples.length - 1);
    ctx.lineWidth = Math.max(0.5, (spec.widthK[0] + (spec.widthK[1] - spec.widthK[0]) * k) * h);
    ctx.beginPath();
    ctx.moveTo(samples[i - 1].x, samples[i - 1].y);
    ctx.lineTo(samples[i].x, samples[i].y);
    ctx.stroke();
  }
  ctx.restore();
}
