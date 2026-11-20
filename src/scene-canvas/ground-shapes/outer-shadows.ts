// src/scene-canvas/ground-shapes/outer-shadows.ts
// Effects painted outside a ground layer's outline, onto whatever was drawn behind it.
// Both run before the layer's own fill, which then covers the inside.

import { rgbaCss } from "../modifiers/index";
import type { RGB, SceneLightContext } from "../modifiers/index";
import type { ShapeCanvas } from "../shapes/types";
import { fadeGradient } from "./fade";
import { clamp01, lerp, type Bounds } from "./shared/geometry";
import { compositeOnto, offscreenContext } from "./shared/offscreen";
import type { GroundLayerPayload } from "./types";

// Copies of the outline that make up the `below` clip; more steps make its sides smoother.
const BELOW_SWEEP_STEPS = 24;

// One blurred fill of the outline, nudged down by `skew` and kept within the shape's width. With a fade, the halo is rendered
// offscreen, the shape is cut out so only the halo remains, and it is masked before compositing.
export function paintOcclusion(
  ctx: CanvasRenderingContext2D,
  p: ShapeCanvas,
  occlusion: NonNullable<GroundLayerPayload["occlusion"]>,
  shadow: RGB,
  outline: Path2D,
  b: Bounds
) {
  const below = occlusion.below !== false;
  const halo = occlusion.fade || below ? offscreenContext("occlusion", ctx) : null;
  const target = halo ?? ctx;
  const deviceScale = ctx.getTransform().a || 1;
  const reach = Math.max(1, occlusion.reach * p.height);
  target.save();
  // The halo never spreads past the shape's own left and right edges; `below` masks it softly instead.
  if (!below) {
    const span = new Path2D();
    span.rect(b.left, b.top - reach * 4, b.right - b.left, b.bottom - b.top + reach * 8);
    target.clip(span);
  }
  target.shadowColor = rgbaCss(shadow, clamp01(occlusion.strength ?? 0.4));
  target.shadowBlur = reach * deviceScale;
  target.shadowOffsetX = 0;
  target.shadowOffsetY = reach * clamp01(occlusion.skew ?? 0.5) * deviceScale;
  target.fillStyle = rgbaCss(shadow, 1);
  target.fill(outline);
  target.restore();
  if (!halo) return;

  halo.save();
  halo.globalCompositeOperation = "destination-out";
  halo.fill(outline);
  if (below) maskBelow(halo, outline, reach);
  if (occlusion.fade) {
    halo.globalCompositeOperation = "destination-in";
    halo.fillStyle = fadeGradient(halo, b, occlusion.fade, false, p.width, p.height);
    halo.fillRect(b.left - reach * 3, b.top - reach * 3, b.right - b.left + reach * 6, b.bottom - b.top + reach * 6);
  }
  halo.restore();
  compositeOnto(ctx, halo);
}

// Keeps only what lies straight under the outline (the outline swept downward), so the halo pools under
// overhangs and never spills beside a vertical edge. The mask is blurred so its sides stay soft.
function maskBelow(halo: CanvasRenderingContext2D, outline: Path2D, reach: number) {
  const maskCanvas = document.createElement("canvas");
  maskCanvas.width = halo.canvas.width;
  maskCanvas.height = halo.canvas.height;
  const mask = maskCanvas.getContext("2d");
  if (!mask) return;
  mask.setTransform(halo.getTransform());
  const sweep = new Path2D();
  for (let i = 0; i <= BELOW_SWEEP_STEPS; i++) {
    sweep.addPath(outline, new DOMMatrix().translate(0, (reach * 3 * i) / BELOW_SWEEP_STEPS));
  }
  const deviceScale = halo.getTransform().a || 1;
  mask.filter = `blur(${(reach * 0.35 * deviceScale) / 2}px)`;
  mask.fillStyle = "#000";
  mask.fill(sweep);
  mask.filter = "none";
  halo.save();
  halo.setTransform(1, 0, 0, 1, 0, 0);
  halo.globalCompositeOperation = "destination-in";
  halo.drawImage(mask.canvas, 0, 0);
  halo.restore();
}

// A blurred copy of the outline cast away from the light; a low light lengthens it.
export function castContactShadow(
  ctx: CanvasRenderingContext2D,
  p: ShapeCanvas,
  cast: NonNullable<GroundLayerPayload["castShadow"]>,
  shadow: RGB,
  outline: Path2D,
  y: (row: number) => number,
  b: Bounds,
  light: SceneLightContext | null | undefined,
  horizon: number
) {
  const elevationK = light ? clamp01((horizon - light.sourceY) / Math.max(1, horizon)) : 0.5;
  const awayX = light ? (light.sourceX < (b.left + b.right) / 2 ? 1 : -1) : 0;
  const reach = Math.max(2, cast.reach * p.height * lerp(1.5, 0.6, elevationK));
  const deviceScale = ctx.getTransform().a || 1;
  ctx.save();
  if (cast.untilRow !== undefined) {
    const area = new Path2D();
    area.rect(0, 0, p.width, y(cast.untilRow));
    ctx.clip(area);
  }
  ctx.shadowColor = rgbaCss(shadow, clamp01(cast.strength ?? 0.5));
  ctx.shadowBlur = reach * deviceScale;
  ctx.shadowOffsetX = awayX * reach * 0.6 * deviceScale;
  ctx.shadowOffsetY = -reach * 0.15 * deviceScale;
  ctx.fillStyle = rgbaCss(shadow, 1);
  ctx.fill(outline);
  ctx.restore();
}
