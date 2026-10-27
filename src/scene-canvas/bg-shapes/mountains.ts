// src/scene-canvas/bg-shapes/mountains.ts

import { seeded01 } from "../modifiers/index";
import type { BgShapeFrame } from "./types";

export interface MountainsSpec {
  kind: "mountains";
  color: string;
  // Peak height above the range's base, as a fraction of the sky above the horizon.
  heightK: number;
  // Lifts the range's base (valleys) above the horizon, as a fraction of the sky; open ends still meet the horizon.
  // The silhouette is still filled down to the horizon. Default 0.
  baseK?: number;
  peaks: number;
  seed: number;
  // 0 = smooth triangles, 1 = rough ridgeline.
  jaggedness?: number;
  // Smooth rolling hills instead of a jagged ridgeline.
  round?: boolean;
  // Horizontal span, as canvas fractions.
  fromXK?: number;
  toXK?: number;
  // Fades the range toward this color at its base, so it sits in the atmosphere.
  haze?: { color: string; amount: number };
  // Seeded dots inside the silhouette, growing toward the base, like distant forest.
  // fromK: trees start this fraction down from the range's top (0 = up to the peaks), keeping peaks bare.
  // "speck": broken clusters of small blobs with uneven opacity, like distant snow-laden forest at night.
  grain?: { color: string; density: number; sizePx: readonly [number, number]; shape?: "dot" | "triangle" | "speck"; fromK?: number };
}

type Point = { x: number; y: number };

export function drawMountains({ ctx, w, horizonY }: BgShapeFrame, spec: MountainsSpec) {
  const left = w * (spec.fromXK ?? 0);
  const right = w * (spec.toXK ?? 1);
  const baseY = horizonY - horizonY * Math.max(0, spec.baseK ?? 0);
  const maxRise = horizonY * spec.heightK;
  const jag = spec.jaggedness ?? 0.4;
  const segments = Math.max(1, spec.peaks) * 2;

  let ridge: Point[] = [];
  for (let i = 0; i <= segments; i++) {
    const isPeak = i % 2 === 1;
    const xJitter = (seeded01(spec.seed, `x${i}`) - 0.5) * 0.6;
    const x = left + ((i + (i > 0 && i < segments ? xJitter : 0)) / segments) * (right - left);
    const isOpenEnd = (i === 0 && (spec.fromXK ?? 0) > 0) || (i === segments && (spec.toXK ?? 1) < 1);
    const rise = isOpenEnd
      ? baseY - horizonY
      : isPeak
        ? maxRise * (0.55 + 0.45 * seeded01(spec.seed, `p${i}`))
        : maxRise * (spec.round ? 0.35 + 0.25 * seeded01(spec.seed, `v${i}`) : 0.25 * seeded01(spec.seed, `v${i}`));
    ridge.push({ x, y: baseY - rise });
  }

  for (let pass = 0; pass < (spec.round ? 0 : 3); pass++) {
    const next: Point[] = [ridge[0]];
    for (let i = 1; i < ridge.length; i++) {
      const a = ridge[i - 1];
      const b = ridge[i];
      const offset = (seeded01(spec.seed, `m${pass}|${i}`) - 0.5) * (b.x - a.x) * jag * 0.5;
      next.push({ x: (a.x + b.x) / 2, y: Math.min(Math.max(a.y, b.y, baseY), (a.y + b.y) / 2 + offset) }, b);
    }
    ridge = next;
  }

  ctx.beginPath();
  ctx.moveTo(left, horizonY + 1);
  if (spec.round) {
    // Points become controls; the curve passes through the midpoints between them.
    ctx.lineTo(ridge[0].x, ridge[0].y);
    for (let i = 1; i < ridge.length - 1; i++) {
      const mx = (ridge[i].x + ridge[i + 1].x) / 2;
      const my = (ridge[i].y + ridge[i + 1].y) / 2;
      ctx.quadraticCurveTo(ridge[i].x, ridge[i].y, mx, my);
    }
    const last = ridge[ridge.length - 1];
    ctx.lineTo(last.x, last.y);
  } else {
    for (const pt of ridge) ctx.lineTo(pt.x, pt.y);
  }
  ctx.lineTo(right, horizonY + 1);
  ctx.closePath();
  ctx.fillStyle = spec.color;
  ctx.fill();

  const top = Math.min(...ridge.map((pt) => pt.y));
  ctx.save();
  ctx.clip();
  if (spec.grain) paintGrain(ctx, spec, left, right, top, horizonY);
  if (spec.haze) {
    const g = ctx.createLinearGradient(0, top, 0, horizonY);
    g.addColorStop(0, withAlpha(spec.haze.color, 0));
    g.addColorStop(1, withAlpha(spec.haze.color, spec.haze.amount));
    ctx.fillStyle = g;
    ctx.fillRect(left, top, right - left, horizonY - top + 1);
  }
  ctx.restore();
}

function withAlpha(rgb: string, a: number) {
  return rgb.replace(/^rgb\(([^)]+)\)$/, `rgba($1, ${Math.max(0, Math.min(1, a))})`);
}

function paintGrain(ctx: CanvasRenderingContext2D, spec: MountainsSpec, left: number, right: number, top: number, base: number) {
  const grain = spec.grain;
  top = Math.max(0, top);
  if (!grain || base <= top) return;
  const [minR, maxR] = grain.sizePx;
  const fromK = Math.max(0, Math.min(0.95, grain.fromK ?? 0));
  const count = Math.round(((right - left) * (base - top) * (1 - fromK)) / 100 * grain.density);
  ctx.fillStyle = grain.color;
  for (let i = 0; i < count; i++) {
    const x = left + seeded01(spec.seed, `gx${i}`) * (right - left);
    const depthK = fromK + (1 - fromK) * Math.sqrt(seeded01(spec.seed, `gy${i}`));
    const y = top + depthK * (base - top);
    const r = minR + (maxR - minR) * depthK * (0.6 + 0.4 * seeded01(spec.seed, `gr${i}`));
    if (grain.shape === "speck") {
      paintSpeck(ctx, spec.seed, i, x, y, r);
      continue;
    }
    ctx.beginPath();
    if (grain.shape === "triangle") {
      ctx.moveTo(x, y - r * 2.2);
      ctx.lineTo(x + r * 0.8, y);
      ctx.lineTo(x - r * 0.8, y);
      ctx.closePath();
    } else {
      ctx.arc(x, y, r, 0, Math.PI * 2);
    }
    ctx.fill();
  }
}

function paintSpeck(ctx: CanvasRenderingContext2D, seed: number, i: number, x: number, y: number, r: number) {
  const blobs = 1 + Math.floor(seeded01(seed, `sn${i}`) * 3);
  ctx.save();
  ctx.globalAlpha = 0.4 + 0.6 * seeded01(seed, `sa${i}`);
  ctx.beginPath();
  for (let j = 0; j < blobs; j++) {
    const bx = x + (seeded01(seed, `sx${i}|${j}`) - 0.5) * r * 1.4;
    const by = y - seeded01(seed, `sy${i}|${j}`) * r * 1.8;
    const br = Math.max(0.35, r * (0.3 + 0.35 * seeded01(seed, `sr${i}|${j}`)));
    ctx.moveTo(bx + br * 0.75, by);
    ctx.ellipse(bx, by, br * 0.75, br * 1.15, 0, 0, Math.PI * 2);
  }
  ctx.fill();
  ctx.restore();
}
