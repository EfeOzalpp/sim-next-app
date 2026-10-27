// src/scene-canvas/bg-shapes/clouds.ts

import { seeded01 } from "../modifiers/index";
import type { BgShapeFrame } from "./types";

export interface CloudsSpec {
  kind: "clouds";
  seed: number;
  count: number;
  // Lit top and shaded underside colors, as rgb() strings.
  color: string;
  shadow: string;
  // Band where cloud bases sit, as fractions of the sky above the horizon (0 = horizon, 1 = top).
  heightK: readonly [number, number];
  // Cloud width range, as fractions of canvas width.
  sizeK: readonly [number, number];
  // Overall opacity. Default 0.6.
  alpha?: number;
  // Horizontal span, as canvas fractions.
  fromXK?: number;
  toXK?: number;
  // Thins clouds around a point (e.g. the moon), as canvas fractions; radiusK is relative to width.
  // strength 1 clears fully at the center, lower keeps a veil.
  clear?: { xK: number; yK: number; radiusK: number; strength?: number };
  // Horizontal stretch of each puff (1 = round). Near `clear`, puffs ease back to round and patchy.
  stretch?: number;
}

function withAlpha(rgb: string, a: number) {
  return rgb.replace(/^rgb\(([^)]+)\)$/, `rgba($1, ${Math.max(0, Math.min(1, a))})`);
}

function puff(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, color: string, alpha: number, sx = 1) {
  if (sx !== 1) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(sx, 1);
    puff(ctx, 0, 0, r, color, alpha);
    ctx.restore();
    return;
  }
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, withAlpha(color, alpha));
  g.addColorStop(0.7, withAlpha(color, alpha * 0.85));
  g.addColorStop(1, withAlpha(color, 0));
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
}

// Each cloud is a dome of soft puffs: a shaded underside layer, then smaller lit puffs lifted on top.
export function drawClouds({ ctx, w, h: frameH, horizonY }: BgShapeFrame, spec: CloudsSpec) {
  const left = w * (spec.fromXK ?? 0);
  const right = w * (spec.toXK ?? 1);
  const alpha = spec.alpha ?? 0.6;
  const clearAt = (x: number, y: number) => {
    const c = spec.clear;
    if (!c) return 1;
    const d = Math.hypot(x - c.xK * w, y - c.yK * frameH) / (c.radiusK * w);
    const t = Math.min(1, Math.max(0, d));
    return 1 - (c.strength ?? 0.8) * (1 - t * t * (3 - 2 * t));
  };
  // 0 at the clearing's center, 1 well outside it.
  const farFromClear = (x: number, y: number) => {
    const c = spec.clear;
    if (!c) return 1;
    const d = Math.hypot(x - c.xK * w, y - c.yK * frameH) / (c.radiusK * w * 2.5);
    const t = Math.min(1, Math.max(0, d));
    return t * t * (3 - 2 * t);
  };
  const stretchAt = (x: number, y: number) => 1 + ((spec.stretch ?? 1) - 1) * farFromClear(x, y);

  for (let c = 0; c < spec.count; c++) {
    const rnd = (k: string) => seeded01(spec.seed, `${c}|${k}`);
    // Perspective: clouds lower toward the horizon are farther, so smaller, flatter and fainter.
    const depth = rnd("y");
    const lift = spec.heightK[0] + (spec.heightK[1] - spec.heightK[0]) * depth;
    const near = 0.45 + 0.55 * depth;
    const cloudW = w * (spec.sizeK[0] + (spec.sizeK[1] - spec.sizeK[0]) * rnd("w")) * near;
    const cloudH = cloudW * (0.16 + 0.1 * rnd("h")) * (0.8 + 0.2 * depth);
    const cx = left + (right - left) * rnd("x");
    const baseY = horizonY - horizonY * lift;
    const cloudAlpha = alpha * (0.55 + 0.45 * depth);
    const puffs = 16 + Math.floor(rnd("n") * 10);

    const shapes = Array.from({ length: puffs }, (_, i) => {
      const along = (rnd(`px${i}`) - 0.5) * 2;
      const dome = 1 - along * along;
      return {
        x: cx + along * cloudW * 0.5,
        y: baseY - cloudH * (0.15 + 0.55 * dome * rnd(`py${i}`)),
        r: cloudH * (0.28 + 0.38 * dome) * (0.75 + 0.5 * rnd(`pr${i}`)),
      };
    });

    for (const s of shapes) puff(ctx, s.x, s.y, s.r, spec.shadow, cloudAlpha * 0.7 * clearAt(s.x, s.y), stretchAt(s.x, s.y));
    for (const s of shapes) puff(ctx, s.x, s.y - s.r * 0.25, s.r * 0.8, spec.color, cloudAlpha * 0.8 * clearAt(s.x, s.y), stretchAt(s.x, s.y));
  }
}
