// src/scene-canvas/ground-shapes/fade.ts

import { clamp01, type Bounds } from "./shared/geometry";
import { compositeOnto, offscreenContext } from "./shared/offscreen";
import type { GroundFade, GroundLineFade } from "./types";

// Line fades here carry canvas pixels, not path units.
export type ScreenFade = GroundFade | GroundLineFade;

const FADE_EDGE: ReadonlyArray<readonly [number, number]> = [[0, 0], [0.4, 0.1], [0.7, 0.4], [1, 1]];

const CURVE_SAMPLES = 12;

function fadeProfile(fade: Pick<GroundFade, "curve" | "stops">): ReadonlyArray<readonly [number, number]> {
  if (fade.stops?.length) return [...fade.stops].sort((x, y) => x[0] - y[0]);
  if (fade.curve === undefined) return FADE_EDGE;
  const power = Math.max(0.05, fade.curve);
  return Array.from({ length: CURVE_SAMPLES + 1 }, (_, i) => {
    const t = i / CURVE_SAMPLES;
    return [t, Math.pow(t, power)] as const;
  });
}

// Keep-alpha along the fade's axis: 1 - strength at a faded edge, easing to 1 across the fade zone.
// left/right/both run across the visible width, top/bottom across the visible height.
export function fadeGradient(ctx: CanvasRenderingContext2D, b: Bounds, fade: ScreenFade, invert: boolean, canvasW: number, canvasH: number) {
  const strength = clamp01(fade.strength ?? 1);
  const a = (keep: number) => {
    const removed = strength * (1 - keep);
    return `rgba(0,0,0,${invert ? removed : 1 - removed})`;
  };
  if ("from" in fade) {
    const g = ctx.createLinearGradient(fade.from.x, fade.from.y, fade.to.x, fade.to.y);
    for (const [t, keep] of fadeProfile(fade)) g.addColorStop(1 - clamp01(t), a(clamp01(keep)));
    return g;
  }
  const vertical = fade.side === "top" || fade.side === "bottom";
  const left = Math.max(0, b.left);
  const right = Math.min(canvasW, b.right);
  const top = Math.max(0, b.top);
  const bottom = Math.min(canvasH, b.bottom);
  // Gradient axis: down for top/bottom, right for left/right, rotated by `angle`.
  const rad = ((fade.angle ?? 0) * Math.PI) / 180;
  const base = vertical ? { x: 0, y: 1 } : { x: 1, y: 0 };
  const ux = base.x * Math.cos(rad) - base.y * Math.sin(rad);
  const uy = base.x * Math.sin(rad) + base.y * Math.cos(rad);
  const cx = (left + right) / 2;
  const cy = (top + bottom) / 2;
  const extent = (Math.abs(ux) * (right - left) + Math.abs(uy) * (bottom - top)) / 2;
  const fadesStart = fade.side === "left" || fade.side === "top" || fade.side === "both";
  const fadesEnd = fade.side === "right" || fade.side === "bottom" || fade.side === "both";
  const k = clamp01(fade.width) * (fade.side === "both" ? 0.5 : 1);
  const g = ctx.createLinearGradient(cx - ux * extent, cy - uy * extent, cx + ux * extent, cy + uy * extent);
  const edge = fadeProfile(fade);
  if (fadesStart) for (const [t, keep] of edge) g.addColorStop(clamp01(t) * k, a(clamp01(keep)));
  else g.addColorStop(0, a(1));
  if (fadesEnd) for (const [t, keep] of edge) g.addColorStop(1 - clamp01(t) * k, a(clamp01(keep)));
  else g.addColorStop(1, a(1));
  return g;
}

// Masks the layer toward its faded edge(s). With a depth (horizontal sides only), only the top band fades:
// the mask is built separately (horizontal fade x vertical band) and erased out of the layer.
export function applyFade(ctx: CanvasRenderingContext2D, b: Bounds, fade: ScreenFade, canvasW: number, canvasH: number, depthPx?: number) {
  const left = Math.max(0, b.left);
  const right = Math.min(canvasW, b.right);
  if (right <= left) return;

  const vertical = "from" in fade || fade.side === "top" || fade.side === "bottom";
  const mask = depthPx === undefined || vertical ? null : offscreenContext("fade-mask", ctx);
  if (!mask || depthPx === undefined || vertical) {
    // destination-in erases whatever the fill doesn't cover, so it spans the whole canvas: drops and other
    // effects reaching past the outline keep the gradient's clamped value instead of being cut off.
    const huge = 1e5;
    ctx.save();
    ctx.globalCompositeOperation = "destination-in";
    ctx.fillStyle = fadeGradient(ctx, b, fade, false, canvasW, canvasH);
    ctx.fillRect(-huge, -huge, huge * 2, huge * 2);
    ctx.restore();
    return;
  }

  const bandBottom = b.top + depthPx;
  mask.fillStyle = fadeGradient(mask, b, fade, true, canvasW, canvasH);
  mask.fillRect(b.left - 1, b.top - 1, b.right - b.left + 2, bandBottom - b.top + 1);
  mask.globalCompositeOperation = "destination-in";
  const v = mask.createLinearGradient(0, b.top, 0, bandBottom);
  v.addColorStop(0, "rgba(0,0,0,1)");
  v.addColorStop(0.5, "rgba(0,0,0,0.75)");
  v.addColorStop(1, "rgba(0,0,0,0)");
  mask.fillStyle = v;
  mask.fillRect(b.left - 1, b.top - 1, b.right - b.left + 2, bandBottom - b.top + 1);
  mask.globalCompositeOperation = "source-over";

  compositeOnto(ctx, mask, "destination-out");
}

// Blurs the layer only inside its fade zones: a blurred copy weighted by how faded each point is
// (1 - product of the fades' keep) is added to the sharp layer weighted by the rest, before the fades apply.
export function blurTowardFades(ctx: CanvasRenderingContext2D, b: Bounds, fades: readonly ScreenFade[], blurPx: number, canvasW: number, canvasH: number) {
  const mask = offscreenContext("blur-mask", ctx);
  const blurred = offscreenContext("blur-copy", ctx);
  if (!mask || !blurred) return;
  const huge = 1e5;

  mask.fillStyle = "#000";
  mask.fillRect(-huge, -huge, huge * 2, huge * 2);
  mask.globalCompositeOperation = "destination-in";
  for (const fade of fades) {
    mask.fillStyle = fadeGradient(mask, b, fade, false, canvasW, canvasH);
    mask.fillRect(-huge, -huge, huge * 2, huge * 2);
  }
  mask.globalCompositeOperation = "source-over";

  blurred.save();
  blurred.setTransform(1, 0, 0, 1, 0, 0);
  blurred.filter = `blur(${blurPx}px)`;
  blurred.drawImage(ctx.canvas, 0, 0);
  blurred.filter = "none";
  blurred.globalCompositeOperation = "destination-out";
  blurred.drawImage(mask.canvas, 0, 0);
  blurred.restore();

  compositeOnto(ctx, mask, "destination-in");
  compositeOnto(ctx, blurred, "lighter");
}
