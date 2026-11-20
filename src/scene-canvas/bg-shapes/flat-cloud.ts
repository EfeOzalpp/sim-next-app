// src/scene-canvas/bg-shapes/flat-cloud.ts

import type { BgShapeFrame } from "./types";
import { buildOutline } from "../ground-shapes/shared/geometry";

export interface FlatCloudSpec {
  kind: "flatCloud";
  // Ground-style outline. xK: canvas fraction; k: height above the horizon as a
  // fraction of the sky (0 = horizon, 1 = top; above 1 runs off the top).
  points: readonly { xK: number; k: number; curve?: { xK: number; k: number }; round?: number; smooth?: boolean }[];
  color: string;
  // Default 1. Below 1 lets what's behind (the moon) glow through.
  alpha?: number;
  // Soft opening in an otherwise flat sky veil; center uses canvas fractions.
  // Uses an rgb(...) color, like the authored SIM palette. Clouds need no opening.
  clear?: { xK: number; yK: number; radiusK: number; strength?: number };
}

export function drawFlatCloud({ ctx, w, h, horizonY }: BgShapeFrame, spec: FlatCloudSpec) {
  if (spec.points.length < 3) return;
  ctx.save();
  ctx.globalAlpha *= spec.alpha ?? 1;
  ctx.fillStyle = spec.color;
  if (spec.clear) {
    const { xK, yK, radiusK, strength = 1 } = spec.clear;
    const gradient = ctx.createRadialGradient(xK * w, yK * h, 0, xK * w, yK * h, Math.max(1, radiusK * w));
    const transparent = spec.color.replace(/^rgb\(([^)]+)\)$/, `rgba($1, ${1 - Math.max(0, Math.min(1, strength))})`);
    gradient.addColorStop(0, transparent);
    gradient.addColorStop(0.35, transparent);
    gradient.addColorStop(1, spec.color);
    ctx.fillStyle = gradient;
  }
  ctx.beginPath();
  buildOutline(spec.points.map(point => ({
    x: point.xK * w, row: point.k, round: point.round, smooth: point.smooth,
    curve: point.curve ? { x: point.curve.xK * w, row: point.curve.k } : undefined,
  })), k => horizonY * (1 - k)).trace(ctx);
  ctx.fill();
  ctx.restore();
}
