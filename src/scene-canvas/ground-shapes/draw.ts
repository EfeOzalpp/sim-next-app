// src/scene-canvas/ground-shapes/draw.ts
// uses ctx directly rather than engines own API surface because it is a one-off hand-rolled implementation
// engine isn't fully resolved so it caters to this specific app's needs in an efficient way.

import { rgbaCss, type RGB, type SceneLightContext } from "../modifiers/index";
import { setCanvasMeta } from "../runtime/p/canvasMeta";
import { makeP } from "../runtime/p/makeP";
import type { ShapeCanvas, ShapeDrawOptions } from "../shapes/types";
import { shapeLifecycle, shapeProjection, shapeStyle } from "../shapes/options";
import { applyFade, blurTowardFades, type ScreenFade } from "./fade";
import { buildOutline, clamp01, horizonY, rowToY, type Bounds } from "./geometry";
import { compositeOnto, offscreenContext } from "./offscreen";
import { paintFarForest } from "./far-forest";
import { castContactShadow, paintOcclusion } from "./outer-shadows";
import { drawBlowingSnow } from "./blowing-snow";
import { drawPuffs } from "./puffs";
import { drawHaze } from "./haze";
import { drawRipples } from "./ripples";
import { paintDrop, paintRim, paintShadowSpot, shadeVolume } from "./surface-shading";
import type { GroundFill, GroundLayerPayload, ResolvedLineFade, ResolvedShadowSpot } from "./types";

interface Baked {
  key: string;
  canvas: HTMLCanvasElement;
  x: number;
  y: number;
  // Scene size and mode it was baked for, so it can be stretched to a new size during a resize.
  cssW: number;
  cssH: number;
  dark: boolean;
}

// One bitmap per resolved layer. Composition creates new payloads on layout changes, so stale entries drop out.
const baked = new WeakMap<GroundLayerPayload, Baked>();
// The last bitmap per layer id, kept across payloads so a resize can keep showing it.
const lastById = new Map<string, Baked>();

// While the scene size keeps changing, layers show their last bitmap stretched instead of re-baking on every
// step; they bake once the size has held still this long.
const RESIZE_SETTLE_MS = 250;
let lastSize = "";
let lastResizeAt = 0;

function resizing(width: number, height: number) {
  const size = `${width}x${height}`;
  const now = performance.now();
  if (size !== lastSize) {
    if (lastSize) lastResizeAt = now;
    lastSize = size;
  }
  return now - lastResizeAt < RESIZE_SETTLE_MS;
}

const FAR_FOREST_MARGIN_K = 0.1;

// Room around the outline for halos, cast shadows, blur and far trees, in CSS pixels.
function bakeMargin(payload: GroundLayerPayload, canvasH: number) {
  const occReach = payload.occlusion?.reach ?? 0;
  const castReach = payload.castShadow?.reach ?? 0;
  const forest = payload.farForest?.length ? FAR_FOREST_MARGIN_K : 0;
  const dropReach = Math.max(0, ...payload.drops.map((d) => Math.max(d.reach, ...(d.profile ?? []).map((s) => s.reach)) + d.blur * 3));
  return (occReach * 2 + castReach * 3 + forest + dropReach) * canvasH + (payload.blur / 100) * canvasH * 3 + 4;
}

// Ground layers are static: each renders once into a bitmap cropped to its visible area, and is only
// re-rendered when the canvas size, light/dark mode, or the light's position changes. Ripples animate,
// so they draw live on top every frame.
export function drawGroundLayer(p: ShapeCanvas, payload: GroundLayerPayload, opts: ShapeDrawOptions = {}) {
  const projection = shapeProjection(opts);
  const style = shapeStyle(opts);
  const { rowOffsetY, rowHeights } = projection;
  if (!rowOffsetY?.length || !rowHeights?.length || typeof document === "undefined") return;

  const target = p.drawingContext;
  const t = target.getTransform();
  const light = style.lightCtx;
  const key = [
    p.width, p.height, t.a, t.e, t.f, style.darkMode ? 1 : 0,
    light ? `${Math.round(light.sourceX)},${Math.round(light.sourceY)}` : "-",
    rowOffsetY.length, Math.round(rowOffsetY[rowOffsetY.length - 1] ?? 0),
  ].join("|");

  if (payload.path.length > 0) {
    let entry = baked.get(payload);
    const dark = style.darkMode === true;
    const stale = lastById.get(payload.id);
    const isResizing = resizing(p.width, p.height);
    if ((!entry || entry.key !== key) && stale && stale.dark === dark && isResizing) {
      // Mid-resize: stretch the last bitmap to the new size; the real bake waits until resizing stops.
      const sx = p.width / stale.cssW;
      const sy = p.height / stale.cssH;
      target.save();
      target.setTransform(1, 0, 0, 1, 0, 0);
      target.drawImage(stale.canvas, stale.x * sx, stale.y * sy, stale.canvas.width * sx, stale.canvas.height * sy);
      target.restore();
    } else {
      if (!entry || entry.key !== key) {
        entry = bakeGroundLayer(p, payload, opts, key) ?? undefined;
        if (entry) {
          baked.set(payload, entry);
          lastById.set(payload.id, entry);
        }
      }
      if (entry) {
        target.save();
        target.setTransform(1, 0, 0, 1, 0, 0);
        target.drawImage(entry.canvas, entry.x, entry.y);
        target.restore();
      }
    }
  }

  if (payload.ripples?.length || payload.puffs?.length || payload.blowingSnow?.length || payload.haze?.length) {
    const timeSec = (shapeLifecycle(opts).timeMs ?? p.millis()) / 1000;
    const y = (row: number) => rowToY(row, rowOffsetY, rowHeights);
    const dark = style.darkMode === true;
    if (payload.haze?.length) drawHaze(p, payload.haze, y, dark, timeSec);
    if (payload.ripples?.length) drawRipples(p, payload.ripples, y, rowHeights, dark, timeSec);
    if (payload.puffs?.length) drawPuffs(p, payload.puffs, y, rowHeights, dark, timeSec);
    if (payload.blowingSnow?.length) drawBlowingSnow(p, payload.blowingSnow, y, dark, timeSec);
  }
}

function bakeGroundLayer(p: ShapeCanvas, payload: GroundLayerPayload, opts: ShapeDrawOptions, key: string): Baked | null {
  const projection = shapeProjection(opts);
  const { rowOffsetY, rowHeights } = projection;
  if (!rowOffsetY?.length || !rowHeights?.length) return null;
  const y = (row: number) => rowToY(row, rowOffsetY, rowHeights);
  const { bounds } = buildOutline(payload.path, y);
  const margin = bakeMargin(payload, p.height);
  const t = p.drawingContext.getTransform();
  const scale = t.a || 1;
  const x0 = Math.max(0, Math.floor((Math.max(0, bounds.left - margin)) * scale + t.e));
  const y0 = Math.max(0, Math.floor((Math.max(0, bounds.top - margin)) * scale + t.f));
  const x1 = Math.ceil(Math.min(p.width, bounds.right + margin) * scale + t.e);
  const y1 = Math.ceil(Math.min(p.height, bounds.bottom + margin) * scale + t.f);
  if (x1 <= x0 || y1 <= y0) return null;

  const canvas = document.createElement("canvas");
  canvas.width = x1 - x0;
  canvas.height = y1 - y0;
  const bakeCtx = canvas.getContext("2d");
  if (!bakeCtx) return null;
  bakeCtx.setTransform(scale, 0, 0, scale, t.e - x0, t.f - y0);
  const bakeSurface = { width: p.width, height: p.height, drawingContext: bakeCtx } as ShapeCanvas;
  renderGroundLayer(bakeSurface, payload, opts);
  return { key, canvas, x: x0, y: y0, cssW: p.width, cssH: p.height, dark: shapeStyle(opts).darkMode === true };
}

// Back to front: the surface (when the layer has a fill), the far forest, then the fade.
function renderGroundLayer(p: ShapeCanvas, payload: GroundLayerPayload, opts: ShapeDrawOptions) {
  const projection = shapeProjection(opts);
  const style = shapeStyle(opts);
  const { rowOffsetY, rowHeights } = projection;
  if (!rowOffsetY?.length || !rowHeights?.length) return;

  const target = p.drawingContext;
  const offscreen = payload.fades.length > 0 || payload.blur > 0;
  const ctx = offscreen ? offscreenContext("layer", target) ?? target : target;
  const fill = style.darkMode ? payload.darkFill ?? payload.fill : payload.fill;
  const light = style.lightCtx;
  const horizon = horizonY(rowOffsetY, rowHeights);
  const y = (row: number) => rowToY(row, rowOffsetY, rowHeights);

  const { bounds: b, trace } = buildOutline(payload.path, y);
  const outline = new Path2D();
  trace(outline);

  if (fill) paintSurface(ctx, p, payload, fill, outline, b, y, horizon, light);
  if (payload.farForest?.length) {
    const surface = surfaceOver(ctx, p);
    for (const forest of payload.farForest) {
      paintFarForest(surface, forest, y, style.darkMode === true);
    }
  }

  if (offscreen && ctx !== target) {
    const deviceScale = target.getTransform().a || 1;
    const blurPx = (payload.blur / 100) * p.height * deviceScale;
    const fades: ScreenFade[] = payload.fades.map((f) =>
      "from" in f ? screenLineFade(f, y) : f
    );
    // With fades, blur stays inside the fade zones; without, it softens the whole layer.
    if (blurPx > 0.25 && fades.length > 0) blurTowardFades(ctx, b, fades, blurPx, p.width, p.height);
    const topRow = Math.min(...payload.path.map((pt) => pt.row));
    for (const fade of fades) {
      const depthPx = !("from" in fade) && fade.depth !== undefined ? y(topRow + fade.depth) - b.top : undefined;
      applyFade(ctx, b, fade, p.width, p.height, depthPx);
    }
    compositeOnto(target, ctx, "source-over", fades.length > 0 ? 0 : blurPx);
  }
}

// The engine draw surface over whichever context the layer is rendering into (bake or fade offscreen),
// reporting the scene's CSS size.
function surfaceOver(ctx: CanvasRenderingContext2D, scene: ShapeCanvas): ShapeCanvas {
  setCanvasMeta(ctx.canvas, { cssW: scene.width, cssH: scene.height });
  return makeP(ctx.canvas, ctx);
}

// Outer shadows, fill, light-driven shading and rim, then hand-placed shadows.
function paintSurface(
  ctx: CanvasRenderingContext2D,
  p: ShapeCanvas,
  payload: GroundLayerPayload,
  fill: GroundFill,
  outline: Path2D,
  b: Bounds,
  y: (row: number) => number,
  horizon: number,
  light: SceneLightContext | null | undefined
) {
  if (payload.occlusion) paintOcclusion(ctx, p, payload.occlusion, fill.shadow, outline, b);
  if (payload.castShadow) castContactShadow(ctx, p, payload.castShadow, fill.shadow, outline, y, b, light, horizon);
  // Drops go down before the fill, which covers any part that falls on the shape itself.
  for (const drop of payload.drops) paintDrop(ctx, drop, fill.shadow, y, p.height);

  ctx.save();
  if (fill.topColor) {
    const topRow = Math.min(...payload.path.map((pt) => pt.row));
    const top = Math.max(0, b.top);
    const bottom = fill.topDepth !== undefined ? y(topRow + fill.topDepth) : Math.min(p.height, b.bottom);
    const g = ctx.createLinearGradient(0, top, 0, Math.max(top + 1, bottom));
    g.addColorStop(0, rgbaCss(fill.topColor, 1));
    g.addColorStop(1, rgbaCss(fill.color, 1));
    ctx.fillStyle = g;
  } else if (fill.nearColor) {
    const g = ctx.createLinearGradient(0, horizon, 0, p.height);
    g.addColorStop(0, rgbaCss(fill.color, 1));
    g.addColorStop(1, rgbaCss(fill.nearColor, 1));
    ctx.fillStyle = g;
  } else {
    ctx.fillStyle = rgbaCss(fill.color, 1);
  }
  ctx.fill(outline);
  ctx.clip(outline);

  if (light && payload.shade) {
    const visible: Bounds = {
      left: Math.max(0, b.left),
      right: Math.min(p.width, b.right),
      top: Math.max(0, b.top),
      bottom: Math.min(p.height, b.bottom),
    };
    if (visible.right > visible.left && visible.bottom > visible.top) {
      // A side cut by the canvas continues off-screen, so push its shadow rim out of view.
      const span = visible.right - visible.left;
      const shading: Bounds = {
        ...visible,
        left: b.left < 0 ? visible.left - span : visible.left,
        right: b.right > p.width ? visible.right + span : visible.right,
      };
      shadeVolume(ctx, shading, light, horizon, fill.shadow, clamp01(fill.shadowStrength ?? 0.55));
      if (payload.plump > 0) paintRim(ctx, outline, visible, light, fill.color, payload.plump);
    }
  }
  payload.shadows.forEach((spot) => {
    const ref = spot.kind === "stroke" && spot.within !== undefined ? payload.shadows[spot.within] : undefined;
    if (ref && ref !== spot) paintShadowWithin(ctx, spot, ref, fill.shadow, y, light, p.height);
    else paintShadowSpot(ctx, spot, fill.shadow, y, light, p.height);
  });
  ctx.restore();
}

// A shadow masked by another shadow's shape: both render offscreen, the reference at full strength with no
// per-anchor strength so it is pure coverage, and the shadow keeps only what falls inside it.
function paintShadowWithin(
  ctx: CanvasRenderingContext2D,
  spot: ResolvedShadowSpot,
  ref: ResolvedShadowSpot,
  shadow: RGB,
  y: (row: number) => number,
  light: SceneLightContext | null | undefined,
  canvasH: number
) {
  const own = offscreenContext("shadow-within", ctx);
  const mask = offscreenContext("shadow-within-mask", ctx);
  if (!own || !mask) return;
  paintShadowSpot(own, spot, shadow, y, light, canvasH);
  const coverage: ResolvedShadowSpot =
    ref.kind === "stroke"
      ? { ...ref, within: undefined, strength: { start: 1, end: 1 }, profile: ref.profile?.map((a) => ({ ...a, strength: undefined })) }
      : { ...ref, strength: 1 };
  paintShadowSpot(mask, coverage, shadow, y, light, canvasH);
  own.save();
  own.setTransform(1, 0, 0, 1, 0, 0);
  own.globalCompositeOperation = "destination-in";
  own.drawImage(mask.canvas, 0, 0);
  own.restore();
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.drawImage(own.canvas, 0, 0);
  ctx.restore();
}

// A line fade in screen pixels, with `to` turned around `from` by its angle.
function screenLineFade(f: ResolvedLineFade, y: (row: number) => number): ScreenFade {
  const from = { x: f.from.x, y: y(f.from.row) };
  let to = { x: f.to.x, y: y(f.to.row) };
  if (f.angle) {
    const rad = (f.angle * Math.PI) / 180;
    const dx = to.x - from.x;
    const dy = to.y - from.y;
    to = { x: from.x + dx * Math.cos(rad) - dy * Math.sin(rad), y: from.y + dx * Math.sin(rad) + dy * Math.cos(rad) };
  }
  return { from, to, curve: f.curve, stops: f.stops };
}
