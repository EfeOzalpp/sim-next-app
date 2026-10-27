// src/scene-canvas/runtime/render/passes/ambient-particles/snowfall.ts

import type { SnowFallSpec } from "../../../../scene-rules/ambient-particles";
import { seeded01, smoothstep01 } from "../../../../modifiers/index";
import type { PLike } from "../../../p/makeP";
import { clamp01 } from "../../../../shared/math";
import { lensSnowSpacing } from "./lensSnowSpacing";

const FADE_IN = 0.1;
const FADE_OUT = 0.2;
// Soft edge of the intensity cutoff, as a share of the flake pool.
const INTENSITY_EDGE = 0.08;
// Share of a lens hit's stay spent sliding (sliders stop after it), and where its fade-out begins.
const HIT_SLIDE_PORTION = 0.35;
const HIT_FADE_FROM = 0.65;
// Crystal shapes: plain star, branched star, hexagon plate. Spin in radians per second, plus or minus.
export const CRYSTAL_VARIANTS = 3;
const CRYSTAL_SPIN = 0.6;

// A six-fold snow crystal of radius r: arms (with side branches on variant 1) or a hexagon plate with spokes.
export function drawCrystal(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  rot: number,
  variant: number,
  color: string
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(0.6, r * 0.16);
  ctx.lineCap = "round";
  ctx.beginPath();
  for (let a = 0; a < 6; a++) {
    const ang = (a * Math.PI) / 3;
    const cx = Math.cos(ang);
    const sy = Math.sin(ang);
    if (variant === 2) {
      const next = ((a + 1) * Math.PI) / 3;
      ctx.moveTo(cx * r, sy * r);
      ctx.lineTo(Math.cos(next) * r, Math.sin(next) * r);
      ctx.moveTo(0, 0);
      ctx.lineTo(cx * r * 0.55, sy * r * 0.55);
      continue;
    }
    ctx.moveTo(0, 0);
    ctx.lineTo(cx * r, sy * r);
    if (variant === 1) {
      const bx = cx * r * 0.55;
      const by = sy * r * 0.55;
      const len = r * 0.32;
      for (const side of [-1, 1]) {
        const b = ang + side * (Math.PI / 4);
        ctx.moveTo(bx, by);
        ctx.lineTo(bx + Math.cos(b) * len, by + Math.sin(b) * len);
      }
    }
  }
  ctx.stroke();
  ctx.restore();
}

// First time each snow layer was drawn, so flakes already mid-cycle at that moment can be skipped.
const startedAt = new WeakMap<SnowFallSpec, number>();

function sceneStartSec(spec: SnowFallSpec, timeSec: number) {
  let start = startedAt.get(spec);
  if (start === undefined || start > timeSec) {
    start = timeSec;
    startedAt.set(spec, start);
  }
  return start;
}

// Visible share of flakes now: two slow sines so the swells never repeat exactly.
function intensityAt(spec: SnowFallSpec, timeSec: number, seed: number) {
  const clock = spec.intensity;
  if (!clock) return 1;
  const w = (Math.PI * 2) / Math.max(1, clock.periodSec);
  const wave = 0.65 * Math.sin(timeSec * w + seed * 6.28) + 0.35 * Math.sin(timeSec * w * 2.3 + seed * 3.1);
  return clock.min + (1 - clock.min) * (0.5 + 0.5 * wave);
}

// Flight geometry is seeded by time, with fixed cycle lengths. Lens hits reserve space for
// their cycle so overlapping arrivals continue falling instead of sticking.
export function drawSnowFall(p: PLike, spec: SnowFallSpec, timeSec: number, compositeAlpha: number) {
  const ctx = p.drawingContext;
  const W = p.width;
  const H = p.height;
  const seed = spec.seed ?? 1;
  const grow = spec.grow ?? 2;
  const sway = spec.sway ?? 40;
  const groups = Math.max(1, Math.round(spec.groups ?? 4));
  const gustW = (Math.PI * 2) / Math.max(1, spec.gustSec ?? 9);
  const hit = spec.hit;
  const holdMax = hit ? hit.holdSec[1] : 0;
  const baseAlpha = (spec.alpha ?? 1) * compositeAlpha;
  const spacing = hit ? lensSnowSpacing(ctx, spec, W, H, timeSec) : undefined;

  ctx.save();
  ctx.fillStyle = spec.color;
  for (let i = 0; i < spec.count; i++) {
    const fallSec = spec.fallSec[0] + (spec.fallSec[1] - spec.fallSec[0]) * seeded01(seed, `${i}|fall`);
    const cycleSec = fallSec + holdMax;
    const clock = timeSec / cycleSec + seeded01(seed, `${i}|phase`);
    const cycle = Math.floor(clock);
    const local = (clock - cycle) * cycleSec;
    const key = `${seed}|${i}|${cycle}`;
    // Visibility is decided once, when the flake starts falling: a flake that fell unseen stays unseen through
    // its stay on the glass. Flakes already stuck when the scene started never fell on screen, so they are skipped.
    const launchSec = timeSec - local;
    if (local > fallSec && launchSec + fallSec < sceneStartSec(spec, timeSec)) continue;
    const rank = seeded01(seed, `${i}|rank`);
    const visible = smoothstep01((intensityAt(spec, launchSec, seed) - rank) / INTENSITY_EDGE);
    if (visible <= 0.01) continue;

    let isHit = hit !== undefined && seeded01(key, "hit") < hit.chance;
    // Most flakes fall in from above; a `sides` share drifts in from the left or right edge instead.
    const side = seeded01(key, "side") < (spec.sides ?? 0) ? (seeded01(key, "sideDir") < 0.5 ? -1 : 1) : 0;
    const x0 = side === 0 ? seeded01(key, "x") * W * 1.2 - W * 0.1 : side < 0 ? -W * 0.06 : W * 1.06;
    const y0 = side === 0 ? -H * 0.05 : H * (0.05 + 0.45 * seeded01(key, "y"));
    const inward = side === 0 ? 0 : -side * W * (0.15 + 0.3 * seeded01(key, "inward"));
    const dist = H * (spec.fallK[0] + (spec.fallK[1] - spec.fallK[0]) * seeded01(key, "dist")) * (side === 0 ? 1 : 0.6);
    const big = spec.big && seeded01(key, "big") < spec.big.chance ? spec.big.scale : 1;
    const r0 = (spec.sizePx[0] + (spec.sizePx[1] - spec.sizePx[0]) * seeded01(key, "size")) * big;
    const group = Math.floor(seeded01(seed, `${i}|group`) * groups);
    const windK = (spec.wind ?? 0) * (0.6 + 0.8 * seeded01(key, "wind"));

    // Flakes headed for the lens do their extra growing on the way in, so the landing has no size jump.
    let growTo = isHit && hit ? grow * hit.size : grow;
    const at = (u: number, atSec = timeSec) => {
      // Ease-out: fast at first, slowing as it falls; the group's gust grows with the fall.
      const eased = 1 - (1 - u) * (1 - u);
      const gust = Math.sin(atSec * gustW + group * 1.7 + seed) * sway * (0.3 + 0.7 * u);
      return { x: x0 + inward * eased + windK * u + gust, y: y0 + dist * eased, r: r0 * (1 + (growTo - 1) * u * u) };
    };

    if (isHit && hit && spacing) {
      const startSec = launchSec + fallSec;
      const end = at(1, startSec);
      const holdSec = hit.holdSec[0] + (hit.holdSec[1] - hit.holdSec[0]) * seeded01(key, "hold");
      const slide = seeded01(key, "slides") < hit.slideShare ? hit.slidePx : 0;
      isHit = spacing.reserve(key, {
        x: end.x,
        top: end.y + Math.min(0, slide),
        bottom: end.y + Math.max(0, slide),
        radius: Math.max(0.4, end.r) * 1.1,
        startSec,
        endSec: startSec + holdSec,
      });
      if (!isHit) growTo = grow;
    }

    const crystal = spec.shape === "crystal";
    const variant = Math.floor(seeded01(key, "variant") * CRYSTAL_VARIANTS);
    const spin = (seeded01(key, "spin") - 0.5) * 2 * CRYSTAL_SPIN;
    const rot0 = seeded01(key, "rot") * Math.PI;

    if (local <= fallSec) {
      const u = local / fallSec;
      const fadeIn = smoothstep01(u / FADE_IN);
      const fadeOut = isHit ? 1 : smoothstep01((1 - u) / FADE_OUT);
      const { x, y, r } = at(u);
      ctx.globalAlpha = clamp01(baseAlpha * fadeIn * fadeOut * visible);
      if (crystal) {
        drawCrystal(ctx, x, y, r, rot0 + spin * local, variant, spec.color);
        continue;
      }
      ctx.beginPath();
      ctx.arc(x, y, Math.max(0.4, r), 0, Math.PI * 2);
      ctx.fill();
      continue;
    }

    if (!isHit || !hit) continue;
    const holdSec = hit.holdSec[0] + (hit.holdSec[1] - hit.holdSec[0]) * seeded01(key, "hold");
    const v = (local - fallSec) / holdSec;
    if (v > 1) continue;

    // Stuck on the lens: bigger; sliders ease down and come to a full stop, then everything holds still
    // before fading out at the end of its stay.
    // Frozen where it landed: the gust from the moment of impact, not the current one.
    const end = at(1, timeSec - (local - fallSec));
    const slides = seeded01(key, "slides") < hit.slideShare;
    const slideK = Math.min(1, v / HIT_SLIDE_PORTION);
    const y = end.y + (slides ? hit.slidePx * (1 - (1 - slideK) * (1 - slideK)) : 0);
    // Same size and opacity it landed with; only the fade at the end changes it.
    const r = end.r;
    const a = clamp01(baseAlpha * (1 - smoothstep01((v - HIT_FADE_FROM) / (1 - HIT_FADE_FROM))) * visible);
    if (a <= 0.01) continue;
    if (crystal) {
      // Crystals stay crisp, frozen at the angle they landed.
      ctx.globalAlpha = a;
      drawCrystal(ctx, end.x, y, r, rot0 + spin * fallSec, variant, spec.color);
      continue;
    }
    const g = ctx.createRadialGradient(end.x, y, 0, end.x, y, r);
    g.addColorStop(0, spec.color);
    g.addColorStop(0.55, spec.color);
    g.addColorStop(1, spec.color.replace(/^rgb\(([^)]+)\)$/, "rgba($1, 0)"));
    ctx.globalAlpha = a;
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(end.x, y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = spec.color;
  }
  ctx.restore();
}
