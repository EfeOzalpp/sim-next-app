// src/scene-canvas/bg-shapes/flat-cloud.ts

import type { BgShapeFrame } from "./types";

export interface FlatCloudSpec {
  kind: "flatCloud";
  // Outline corners, straight edges between them. xK: canvas fraction; k: height above the horizon as a
  // fraction of the sky (0 = horizon, 1 = top; above 1 runs off the top).
  points: readonly { xK: number; k: number }[];
  color: string;
  // Default 1. Below 1 lets what's behind (the moon) glow through.
  alpha?: number;
}

export function drawFlatCloud({ ctx, w, horizonY }: BgShapeFrame, spec: FlatCloudSpec) {
  if (spec.points.length < 3) return;
  ctx.save();
  ctx.globalAlpha = spec.alpha ?? 1;
  ctx.fillStyle = spec.color;
  ctx.beginPath();
  spec.points.forEach((pt, i) => {
    const x = pt.xK * w;
    const y = horizonY - pt.k * horizonY;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}
