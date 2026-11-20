// src/scene-canvas/ground-shapes/surface-shading.ts
// Effects painted inside a ground layer's outline; callers clip to the shape first.

import { mixRgb, rgbaCss } from "../modifiers/index";
import type { RGB, SceneLightContext } from "../modifiers/index";
import { shadowSizeBasis } from "../shared/sceneSizing";
import { clamp01, lerp, traceOpenPath, type Bounds } from "./shared/geometry";
import { compositeOnto, offscreenContext } from "./shared/offscreen";
import type { GroundPlump, GroundShadowAnchor, ResolvedDrop, ResolvedShadowSpot, ResolvedShadowStroke } from "./types";

// An oval lit core faces the light; shadow wraps around the far side and the base.
// A low light shrinks and lifts the core (more wrap), a light far to the side pulls it sideways.
// `elevation` (0..1) overrides the height read from `horizon`, for callers drawing in their own local coordinates.
export function shadeVolume(
  ctx: CanvasRenderingContext2D,
  b: Bounds,
  light: SceneLightContext,
  horizon: number,
  shadow: RGB,
  strength: number,
  elevation?: number
) {
  const w = b.right - b.left;
  const h = b.bottom - b.top;
  const centerX = (b.left + b.right) / 2;
  const elevationK = elevation ?? clamp01((horizon - light.sourceY) / Math.max(1, horizon));
  const towardLight = light.sourceX < centerX ? -1 : 1;
  const sideK = clamp01((Math.abs(centerX - light.sourceX) / Math.max(1, light.sceneW)) * 2);

  const cx = centerX + towardLight * w * lerp(0.08, 0.28, sideK);
  const cy = b.top + h * lerp(0.22, 0.38, elevationK);
  const rx = Math.max(1, w * lerp(0.5, 0.72, elevationK));
  const ry = Math.max(1, h * lerp(0.62, 0.9, elevationK));

  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(rx, ry);
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
  g.addColorStop(0, rgbaCss(shadow, 0));
  g.addColorStop(0.35, rgbaCss(shadow, 0));
  g.addColorStop(0.6, rgbaCss(shadow, strength * 0.25));
  g.addColorStop(0.85, rgbaCss(shadow, strength * 0.7));
  g.addColorStop(1, rgbaCss(shadow, strength));
  ctx.fillStyle = g;
  ctx.fillRect((b.left - cx) / rx, (b.top - cy) / ry, w / rx, h / ry);
  ctx.restore();
}

// Soft light hugging the outline on the light-facing side. Stacked strokes of the outline,
// clipped to the shape, build a falloff from the edge inward without a blur filter.
export function paintRim(ctx: CanvasRenderingContext2D, outline: Path2D, b: Bounds, light: SceneLightContext, base: RGB, plump: GroundPlump) {
  if (typeof plump === "number") {
    if (plump > 0) paintUniformRim(ctx, outline, b, light, base, plump);
    return;
  }
  const top = Math.max(0, plump.top);
  const bottom = Math.max(0, plump.bottom);
  if (top === bottom) {
    if (top > 0) paintUniformRim(ctx, outline, b, light, base, top);
    return;
  }

  // Blend complete rim treatments, including their reach and softness. This only runs
  // when the ground bitmap is baked; animation continues to reuse that bitmap.
  for (const [strength, topWeight] of [[top, 1], [bottom, 0]]) {
    if (strength <= 0) continue;
    const rim = offscreenContext("rim-profile", ctx);
    if (!rim) return;
    paintUniformRim(rim, outline, b, light, base, strength);
    rim.save();
    rim.globalCompositeOperation = "destination-in";
    const mask = rim.createLinearGradient(0, b.top, 0, Math.max(b.top + 1, b.bottom));
    mask.addColorStop(0, `rgba(255,255,255,${topWeight})`);
    mask.addColorStop(1, `rgba(255,255,255,${1 - topWeight})`);
    rim.fillStyle = mask;
    const w = b.right - b.left;
    const h = b.bottom - b.top;
    rim.fillRect(b.left - w, b.top - h, w * 3, h * 3);
    rim.restore();
    compositeOnto(ctx, rim);
  }
}

function paintUniformRim(ctx: CanvasRenderingContext2D, outline: Path2D, b: Bounds, light: SceneLightContext, base: RGB, plump: number) {
  const cx = (b.left + b.right) / 2;
  const cy = (b.top + b.bottom) / 2;
  const dx = light.sourceX - cx;
  const dy = light.sourceY - cy;
  const len = Math.max(1e-6, Math.hypot(dx, dy));
  const ux = dx / len;
  const uy = dy / len;
  // Distance from the center to the bounds' edge along the light direction.
  const extent = Math.abs(ux) * (b.right - b.left) / 2 + Math.abs(uy) * (b.bottom - b.top) / 2;
  const reach = Math.max(4, Math.min(b.right - b.left, b.bottom - b.top) * 0.18 * plump);
  const rim = mixRgb(base, light.lightColor, 0.75);
  const passes = 8;
  const g = ctx.createLinearGradient(cx + ux * extent, cy + uy * extent, cx, cy);
  g.addColorStop(0, rgbaCss(rim, (0.9 * plump) / passes));
  g.addColorStop(1, rgbaCss(rim, 0));
  ctx.save();
  ctx.lineJoin = "round";
  ctx.strokeStyle = g;
  for (let i = passes; i >= 1; i--) {
    ctx.lineWidth = reach * 2 * (i / passes);
    ctx.stroke(outline);
  }
  ctx.restore();
}

function shadowStops(g: CanvasGradient, shadow: RGB, strength: number) {
  g.addColorStop(0, rgbaCss(shadow, strength));
  g.addColorStop(0.45, rgbaCss(shadow, strength * 0.6));
  g.addColorStop(1, rgbaCss(shadow, 0));
}

// Oval falloff around (cx, baseY) with separate radii above and below the base line.
function paintOval(ctx: CanvasRenderingContext2D, cx: number, baseY: number, rx: number, ry: number, upward: boolean, shadow: RGB, strength: number) {
  ctx.save();
  ctx.translate(cx, baseY);
  ctx.scale(rx, ry);
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
  shadowStops(g, shadow, strength);
  ctx.fillStyle = g;
  ctx.fillRect(-1, upward ? -1 : 0, 2, 1);
  ctx.restore();
}

// Darkest along the anchored edge, fading in an oval across the region, its ends, and a little past the edge.
// `extendPx` stretches the oval at the same level away from the light.
export function paintShadowSpot(
  ctx: CanvasRenderingContext2D,
  spot: ResolvedShadowSpot,
  shadow: RGB,
  y: (row: number) => number,
  light: SceneLightContext | null | undefined,
  canvasW: number,
  canvasH: number
) {
  if (spot.kind === "stroke") {
    paintStrokeShadow(ctx, spot, shadow, y, shadowSizeBasis(spot, canvasW, canvasH));
    return;
  }
  const top = y(spot.topRow);
  const bottom = y(spot.bottomRow);
  const w = spot.right - spot.left;
  const h = bottom - top;
  if (w <= 0 || h <= 0) return;
  const fromTop = spot.anchor === "top";
  const base = fromTop ? top : bottom;
  const spotCx = (spot.left + spot.right) / 2;
  const dir = light ? (light.sourceX < spotCx ? 1 : -1) : 0;
  const extra = dir === 0 ? 0 : Math.max(0, spot.extendPx);
  const cx = spotCx + (dir * extra) / 2;
  const rx = (w + extra) / 2;
  const strength = clamp01(spot.strength);

  paintOval(ctx, cx, base, rx, h, !fromTop, shadow, strength);
  paintOval(ctx, cx, base, rx, h * 0.35, fromTop, shadow, strength);
}

// A gaussian band along an open line. The shape is drawn far off-canvas and only its blurred canvas
// shadow is offset back into place, so no hard core shows. With a profile, the line becomes a ribbon
// whose width follows the profile, blurred once so overlapping parts never stack up.
function paintStrokeShadow(ctx: CanvasRenderingContext2D, spot: ResolvedShadowStroke, shadow: RGB, y: (row: number) => number, sizeBasisPx: number) {
  if (spot.path.length < 2) return;
  // Only anchors with a height shape the ribbon; the rest just set strength.
  const shaped = spot.profile?.filter((a): a is ShapeAnchor => a.height !== undefined);
  const profile = shaped?.length ? shaped : undefined;
  const spread = Math.max(1, (profile ? Math.max(...profile.map((a) => a.height)) : spot.height) * sizeBasisPx);
  const baseStrength = (k: number) => spot.strength.start + (spot.strength.end - spot.strength.start) * k;
  const strengthAnchors = spot.profile?.filter((a) => a.strength !== undefined) ?? [];
  const anchorStrengths = strengthAnchors.length > 0;
  // Anchors with their own strength override the stroke's; elsewhere it follows its start/end blend.
  const strengthAt = (k: number) =>
    clamp01(anchorStrengths && spot.profile ? profileValue(spot.profile, k, (a) => a.strength ?? baseStrength(a.k)) : baseStrength(k));
  if (spot.flat) {
    paintFlatRibbon(ctx, sampleOpenPath(spot.path, y), (k) => (profile ? profileHeight(profile, k) : spot.height) * sizeBasisPx,
      rgbaCss(shadow, strengthAt(0)), spot.round?.start ?? 0, spot.round?.end ?? 0);
    return;
  }
  if (profile?.some((a) => a.blur !== undefined)) {
    const fallback = spot.blur !== undefined ? spot.blur * sizeBasisPx : spread * 0.6;
    paintLeveledRibbon(ctx, sampleOpenPath(spot.path, y), profile, sizeBasisPx, fallback, shadow, strengthAt, spot.round?.start ?? 0, spot.round?.end ?? 0);
    return;
  }
  // A canvas shadow carries one opacity, so a strength that changes along the line takes the ribbon route.
  if (spot.strength.start !== spot.strength.end || anchorStrengths) {
    const flat: readonly ShapeAnchor[] = profile ?? [{ k: 0, height: spot.height }, { k: 1, height: spot.height }];
    const softness = spot.blur !== undefined ? spot.blur * sizeBasisPx : profile ? spread * 0.6 : spread;
    paintLeveledRibbon(ctx, sampleOpenPath(spot.path, y), flat, sizeBasisPx, softness, shadow, strengthAt, spot.round?.start ?? 1, spot.round?.end ?? 1);
    return;
  }
  const deviceScale = ctx.getTransform().a || 1;
  const away = 100000;
  ctx.save();
  ctx.translate(-away, 0);
  ctx.beginPath();
  if (profile) {
    traceRibbon(ctx, sampleOpenPath(spot.path, y), (k) => profileHeight(profile, k) * sizeBasisPx, spot.round?.start ?? 1, spot.round?.end ?? 1);
  } else {
    traceOpenPath(spot.path, y, ctx);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.lineWidth = spread;
  }
  ctx.fillStyle = rgbaCss(shadow, 1);
  ctx.strokeStyle = rgbaCss(shadow, 1);
  ctx.shadowColor = rgbaCss(shadow, clamp01(spot.strength.start));
  const softness = spot.blur !== undefined ? spot.blur * sizeBasisPx : profile ? spread * 0.6 : spread;
  ctx.shadowBlur = Math.max(0, softness) * deviceScale;
  ctx.shadowOffsetX = away * deviceScale;
  ctx.shadowOffsetY = 0;
  if (profile) ctx.fill();
  else ctx.stroke();
  ctx.restore();
}

function profileValue<A extends GroundShadowAnchor>(profile: readonly A[], k: number, value: (a: A) => number) {
  if (k <= profile[0].k) return value(profile[0]);
  for (let i = 1; i < profile.length; i++) {
    const a = profile[i - 1];
    const b = profile[i];
    if (k <= b.k) {
      const t = b.k > a.k ? (k - a.k) / (b.k - a.k) : 1;
      const eased = t * t * (3 - 2 * t);
      return value(a) + (value(b) - value(a)) * eased;
    }
  }
  return value(profile[profile.length - 1]);
}

type ShapeAnchor = GroundShadowAnchor & { height: number };

function profileHeight(profile: readonly ShapeAnchor[], k: number) {
  return profileValue(profile, k, (a) => a.height);
}

// The band's outline filled once: start cap, one edge, end cap, back along the other edge.
function paintFlatRibbon(
  ctx: CanvasRenderingContext2D,
  samples: readonly Sample[],
  width: (k: number) => number,
  color: string,
  roundStart: number,
  roundEnd: number
) {
  if (samples.length < 2) return;
  const { left, right } = ribbonEdges(samples, width);
  const caps = ribbonCaps(samples, left, right, width, roundStart, roundEnd);
  const outline = [...caps.start, ...left, ...caps.end, ...[...right].reverse()];
  ctx.save();
  ctx.fillStyle = color;
  ctx.beginPath();
  outline.forEach((pt, i) => (i === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y)));
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

const BLUR_LEVELS = 4;

// Per-anchor softness. Canvas blur is one value per draw, so the ribbon is drawn once per blur level;
// each section's opacity in a pass is its weight for that level (weights sum to 1). Sections are
// painted offscreen as abutting quads, so their opacity is exact, then the pass is blurred as one image
// with a canvas filter, cropped to the ribbon's bounds.
function paintLeveledRibbon(
  ctx: CanvasRenderingContext2D,
  samples: readonly Sample[],
  profile: readonly ShapeAnchor[],
  sizeBasisPx: number,
  fallbackBlurPx: number,
  shadow: RGB,
  strengthAt: (k: number) => number,
  roundStart: number,
  roundEnd: number
) {
  if (samples.length < 2) return;
  const blurPx = (k: number) => profileValue(profile, k, (a) => (a.blur !== undefined ? a.blur * sizeBasisPx : fallbackBlurPx));
  const width = (k: number) => profileHeight(profile, k) * sizeBasisPx;
  const { left, right } = ribbonEdges(samples, width);
  const caps = ribbonCaps(samples, left, right, width, roundStart, roundEnd);
  const blurs = samples.map((s) => blurPx(s.k));
  const lo = Math.min(...blurs);
  const hi = Math.max(...blurs);
  const levels = hi - lo < 0.5 ? [lo] : Array.from({ length: BLUR_LEVELS }, (_, i) => lo + ((hi - lo) * i) / (BLUR_LEVELS - 1));
  const step = levels.length > 1 ? levels[1] - levels[0] : 1;
  // Sections carry their strength relative to the peak, and the peak applies once when compositing,
  // so overlapping sections at tight bends still clamp at full instead of stacking darker.
  const peak = Math.max(...samples.map((s) => strengthAt(s.k)));
  if (peak <= 0) return;
  const relative = (k: number) => strengthAt(k) / peak;
  const transform = ctx.getTransform();
  const scale = transform.a || 1;
  const offX = transform.e;
  const offY = transform.f;
  const outline = [...left, ...right, ...caps.start, ...caps.end];
  const xs = outline.map((pt) => pt.x);
  const ys = outline.map((pt) => pt.y);
  const box = { left: Math.min(...xs), right: Math.max(...xs), top: Math.min(...ys), bottom: Math.max(...ys) };
  const margin = 2;

  levels.forEach((level) => {
    const pass = offscreenContext("stroke-level", ctx);
    if (!pass) return;
    // Each section is written into red as an opaque fill plus a 1px outline, so neighbors overlap and
    // overwrite instead of adding: shared edges are fully covered and never leave a lighter seam.
    pass.lineJoin = "round";
    pass.lineWidth = 1 / scale;
    const paint = (weight: number, trace: () => void) => {
      const style = `rgb(${Math.round(clamp01(weight) * 255)},0,0)`;
      pass.fillStyle = style;
      pass.strokeStyle = style;
      pass.beginPath();
      trace();
      pass.closePath();
      pass.fill();
      pass.stroke();
    };
    for (let i = 0; i < samples.length - 1; i++) {
      const mid = (blurs[i] + blurs[i + 1]) / 2;
      const weight = levels.length === 1 ? 1 : Math.max(0, 1 - Math.abs(mid - level) / step);
      if (weight <= 0) continue;
      paint(weight * relative((samples[i].k + samples[i + 1].k) / 2), () => {
        pass.moveTo(left[i].x, left[i].y);
        pass.lineTo(left[i + 1].x, left[i + 1].y);
        pass.lineTo(right[i + 1].x, right[i + 1].y);
        pass.lineTo(right[i].x, right[i].y);
      });
    }
    // End caps take the weight of their end's blur level.
    for (const [cap, blur, k] of [[caps.start, blurs[0], 0], [caps.end, blurs[blurs.length - 1], 1]] as const) {
      const weight = levels.length === 1 ? 1 : Math.max(0, 1 - Math.abs(blur - level) / step);
      if (weight <= 0 || cap.length < 3) continue;
      paint(weight * relative(k), () => cap.forEach((pt, i) => (i === 0 ? pass.moveTo(pt.x, pt.y) : pass.lineTo(pt.x, pt.y))));
    }
    // Red becomes alpha in the shadow color, over the ribbon's bounding box only.
    const bx = Math.max(0, Math.floor((box.left - margin) * scale + offX));
    const by = Math.max(0, Math.floor((box.top - margin) * scale + offY));
    const bw = Math.min(pass.canvas.width - bx, Math.ceil((box.right - box.left + margin * 2) * scale));
    const bh = Math.min(pass.canvas.height - by, Math.ceil((box.bottom - box.top + margin * 2) * scale));
    if (bw <= 0 || bh <= 0) return;
    const image = pass.getImageData(bx, by, bw, bh);
    const data = image.data;
    for (let j = 0; j < data.length; j += 4) {
      const a = (data[j] * data[j + 3]) / 255;
      data[j] = shadow.r;
      data[j + 1] = shadow.g;
      data[j + 2] = shadow.b;
      data[j + 3] = a;
    }
    pass.putImageData(image, bx, by);
    const dx = Math.max(0, Math.floor(box.left * scale + offX - level * scale * 2));
    const dy = Math.max(0, Math.floor(box.top * scale + offY - level * scale * 2));
    const dw = Math.min(pass.canvas.width - dx, Math.ceil((box.right - box.left) * scale + level * scale * 4));
    const dh = Math.min(pass.canvas.height - dy, Math.ceil((box.bottom - box.top) * scale + level * scale * 4));
    if (dw <= 0 || dh <= 0) return;
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = peak;
    ctx.filter = level > 0.25 ? `blur(${(level * scale) / 2}px)` : "none";
    ctx.drawImage(pass.canvas, dx, dy, dw, dh, dx, dy, dw, dh);
    ctx.restore();
  });
}

// Spacing between ribbon samples, in canvas units: small enough that per-section weights read as smooth.
const SAMPLE_PX = 2;

interface Sample {
  x: number;
  y: number;
  k: number;
}

// Flattens the open path into evenly-weighted samples with their position k along its length.
function sampleOpenPath(path: Parameters<typeof traceOpenPath>[0], y: (row: number) => number): Sample[] {
  const pts: { x: number; y: number }[] = [];
  let cx = 0;
  let cy = 0;
  const recorder = {
    moveTo(x: number, yy: number) { pts.push({ x, y: yy }); cx = x; cy = yy; },
    lineTo(x: number, yy: number) {
      const steps = Math.max(2, Math.ceil(Math.hypot(x - cx, yy - cy) / SAMPLE_PX));
      for (let i = 1; i <= steps; i++) pts.push({ x: cx + ((x - cx) * i) / steps, y: cy + ((yy - cy) * i) / steps });
      cx = x;
      cy = yy;
    },
    quadraticCurveTo(qx: number, qy: number, x: number, yy: number) {
      // The control polygon's length bounds the curve's length.
      const approx = Math.hypot(qx - cx, qy - cy) + Math.hypot(x - qx, yy - qy);
      const steps = Math.max(4, Math.ceil(approx / SAMPLE_PX));
      for (let i = 1; i <= steps; i++) {
        const t = i / steps;
        const u = 1 - t;
        pts.push({ x: u * u * cx + 2 * u * t * qx + t * t * x, y: u * u * cy + 2 * u * t * qy + t * t * yy });
      }
      cx = x;
      cy = yy;
    },
  } as unknown as CanvasPath;
  traceOpenPath(path, y, recorder);

  const lengths = [0];
  for (let i = 1; i < pts.length; i++) {
    lengths.push(lengths[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y));
  }
  const total = Math.max(1e-6, lengths[lengths.length - 1]);
  return pts.map((pt, i) => ({ ...pt, k: lengths[i] / total }));
}

function ribbonEdges(samples: readonly Sample[], width: (k: number) => number) {
  const left: { x: number; y: number }[] = [];
  const right: { x: number; y: number }[] = [];
  samples.forEach((s, i) => {
    const a = samples[Math.max(0, i - 1)];
    const b = samples[Math.min(samples.length - 1, i + 1)];
    const len = Math.max(1e-6, Math.hypot(b.x - a.x, b.y - a.y));
    const nx = -(b.y - a.y) / len;
    const ny = (b.x - a.x) / len;
    const half = Math.max(0, width(s.k)) / 2;
    left.push({ x: s.x + nx * half, y: s.y + ny * half });
    right.push({ x: s.x - nx * half, y: s.y - ny * half });
  });
  return { left, right };
}

const CAP_STEPS = 12;

// Semi-elliptical end caps: `round` scales how far each bulges past its endpoint (1 = semicircle).
// Start cap runs right edge -> left edge, end cap left edge -> right edge, both around the outside.
function ribbonCaps(
  samples: readonly Sample[],
  left: readonly { x: number; y: number }[],
  right: readonly { x: number; y: number }[],
  width: (k: number) => number,
  roundStart: number,
  roundEnd: number
) {
  const cap = (c: Sample, inner: Sample, from: { x: number; y: number }, to: { x: number; y: number }, half: number, round: number) => {
    const len = Math.max(1e-6, Math.hypot(c.x - inner.x, c.y - inner.y));
    const ux = (c.x - inner.x) / len;
    const uy = (c.y - inner.y) / len;
    const ax = (from.x - c.x) / Math.max(1e-6, half);
    const ay = (from.y - c.y) / Math.max(1e-6, half);
    const out = Math.max(0, round) * half;
    if (half < 0.5 || out < 0.5) return [from, to];
    return Array.from({ length: CAP_STEPS + 1 }, (_, i) => {
      const t = (i / CAP_STEPS) * Math.PI;
      return { x: c.x + ax * half * Math.cos(t) + ux * out * Math.sin(t), y: c.y + ay * half * Math.cos(t) + uy * out * Math.sin(t) };
    });
  };
  const n = samples.length;
  return {
    start: cap(samples[0], samples[1], right[0], left[0], width(0) / 2, roundStart),
    end: cap(samples[n - 1], samples[n - 2], left[n - 1], right[n - 1], width(1) / 2, roundEnd),
  };
}

// Outlines a band around the samples, half its local width on each side, with rounded end caps.
function traceRibbon(ctx: CanvasRenderingContext2D, samples: readonly Sample[], width: (k: number) => number, roundStart: number, roundEnd: number) {
  if (samples.length < 2) return;
  const { left, right } = ribbonEdges(samples, width);
  const caps = ribbonCaps(samples, left, right, width, roundStart, roundEnd);
  ctx.moveTo(left[0].x, left[0].y);
  for (const pt of left) ctx.lineTo(pt.x, pt.y);
  for (const pt of caps.end) ctx.lineTo(pt.x, pt.y);
  for (let i = right.length - 1; i >= 0; i--) ctx.lineTo(right[i].x, right[i].y);
  for (const pt of caps.start) ctx.lineTo(pt.x, pt.y);
  ctx.closePath();
}

// Occlusion hanging straight down from a line: each sliver between two samples becomes a vertical band,
// darkest at the line and gone `reach` below it. Bands are painted offscreen additively so shared edges
// never seam, tinted once, then composited with a light blur that softens the sides and ends.
export function paintDrop(ctx: CanvasRenderingContext2D, drop: ResolvedDrop, shadow: RGB, y: (row: number) => number, canvasH: number) {
  const samples = sampleOpenPath(drop.path, y);
  if (samples.length < 2) return;
  const reaches = samples.map((s) => dropValue(drop, s.k, "reach") * canvasH);
  // Sections carry their strength relative to the peak, which applies once when compositing.
  const strengths = samples.map((s) => clamp01(dropValue(drop, s.k, "strength")));
  const peak = Math.max(...strengths);
  if (peak <= 0) return;
  const pass = offscreenContext("drop", ctx);
  if (!pass) return;

  pass.globalCompositeOperation = "lighter";
  for (let i = 0; i < samples.length - 1; i++) {
    const a = samples[i];
    const b = samples[i + 1];
    const ra = reaches[i];
    const rb = reaches[i + 1];
    if (ra <= 0 && rb <= 0) continue;
    const top = (a.y + b.y) / 2;
    const rel = (strengths[i] + strengths[i + 1]) / 2 / peak;
    const g = pass.createLinearGradient(0, top, 0, top + Math.max(1, (ra + rb) / 2));
    g.addColorStop(0, `rgba(0,0,0,${rel})`);
    g.addColorStop(0.45, `rgba(0,0,0,${rel * 0.4})`);
    g.addColorStop(1, "rgba(0,0,0,0)");
    pass.fillStyle = g;
    pass.beginPath();
    pass.moveTo(a.x, a.y);
    pass.lineTo(b.x, b.y);
    pass.lineTo(b.x, b.y + rb);
    pass.lineTo(a.x, a.y + ra);
    pass.closePath();
    pass.fill();
  }

  const xs = samples.map((s) => s.x);
  const box = {
    left: Math.min(...xs),
    right: Math.max(...xs),
    top: Math.min(...samples.map((s) => s.y)),
    bottom: Math.max(...samples.map((s, i) => s.y + reaches[i])),
  };
  const blurCss = drop.blur * canvasH;
  const margin = blurCss * 3 + 2;
  pass.globalCompositeOperation = "source-in";
  pass.fillStyle = rgbaCss(shadow, 1);
  pass.fillRect(box.left - margin, box.top - margin, box.right - box.left + margin * 2, box.bottom - box.top + margin * 2);
  pass.globalCompositeOperation = "source-over";

  const t = ctx.getTransform();
  const scale = t.a || 1;
  const dx = Math.max(0, Math.floor((box.left - margin) * scale + t.e));
  const dy = Math.max(0, Math.floor((box.top - margin) * scale + t.f));
  const dw = Math.min(pass.canvas.width - dx, Math.ceil((box.right - box.left + margin * 2) * scale));
  const dh = Math.min(pass.canvas.height - dy, Math.ceil((box.bottom - box.top + margin * 2) * scale));
  if (dw <= 0 || dh <= 0) return;
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = peak;
  if (blurCss > 0.1) ctx.filter = `blur(${(blurCss * scale) / 2}px)`;
  ctx.drawImage(pass.canvas, dx, dy, dw, dh, dx, dy, dw, dh);
  ctx.restore();
}

function dropValue(drop: ResolvedDrop, k: number, field: "reach" | "strength") {
  const profile = drop.profile;
  if (!profile?.length) return drop[field];
  if (k <= profile[0].k) return profile[0][field];
  for (let i = 1; i < profile.length; i++) {
    const a = profile[i - 1];
    const b = profile[i];
    if (k <= b.k) {
      const t = b.k > a.k ? (k - a.k) / (b.k - a.k) : 1;
      return a[field] + (b[field] - a[field]) * t * t * (3 - 2 * t);
    }
  }
  return profile[profile.length - 1][field];
}
