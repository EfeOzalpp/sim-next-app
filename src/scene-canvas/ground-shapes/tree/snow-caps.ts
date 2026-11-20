// src/scene-canvas/ground-shapes/tree/snow-caps.ts

import { seeded01 } from "../../modifiers/index";
import type { Pt } from "../shared/geometry";
import { sampleSpine, type BranchSnowParams, type SnowParams, type SpinePoint, type TrunkSnowParams } from "./skeleton";

export interface SnowCap {
  // The cap outline: the grown cluster above the snow line, with every corner rounded off.
  cap: Pt[];
  // A round shadow at the cap's lower left.
  fold: { x: number; y: number; radius: number };
}

const LIP_STEPS = 16;
const CAP_POINTS = 48;
const MAX_SMOOTH_PASSES = 12;

// A snow cap for one cluster, worked out from its final, rotated outline so the snow always sits on top.
// The snow line crosses the cluster's middle at `depth` of its height, tilted by `angle` and bowing down in
// the middle by `sag`; its ends curve back up so it meets the cluster's sides softly.
export function snowCap(outline: readonly Pt[], params: SnowParams, seed: number, key: string): SnowCap | null {
  if (outline.length < 3) return null;
  const r = (name: string) => seeded01(seed, `snow-${key}-${name}`);

  const cx = outline.reduce((sum, p) => sum + p.x, 0) / outline.length;
  const cy = outline.reduce((sum, p) => sum + p.y, 0) / outline.length;
  const k = 1 + params.overhang;
  const body = outline.map((p) => ({ x: cx + (p.x - cx) * k, y: cy + (p.y - cy) * k }));

  let minX = Infinity;
  let maxX = -Infinity;
  let top = Infinity;
  let bottom = -Infinity;
  for (const p of body) {
    minX = Math.min(minX, p.x);
    maxX = Math.max(maxX, p.x);
    top = Math.min(top, p.y);
    bottom = Math.max(bottom, p.y);
  }
  const w = maxX - minX;
  const h = bottom - top;
  if (w <= 0 || h <= 0) return null;

  const depth = params.depth * (1 + (r("depth") - 0.5) * 2 * params.depthJitter);
  const midX = (minX + maxX) / 2;
  const midY = top + h * depth;
  const slope = Math.tan(params.angle + (r("angle") - 0.5) * 2 * params.angleJitter);
  const pad = w * 0.15;
  const x0 = minX - pad;
  const x1 = maxX + pad;
  const halfSpan = (x1 - x0) / 2;
  const lineY = (x: number) => {
    const u = (x - midX) / halfSpan;
    return midY + (x - midX) * slope + h * params.sag * (1 - u * u);
  };

  const lip: Pt[] = [];
  for (let s = 0; s <= LIP_STEPS; s++) {
    const x = x0 + (x1 - x0) * (s / LIP_STEPS);
    lip.push({ x, y: lineY(x) });
  }
  const above = [...lip, { x: x1, y: top - h - Math.abs(slope) * w }, { x: x0, y: top - h - Math.abs(slope) * w }];

  const clipped = clipToConvex(body, above);
  if (clipped.length < 3) return null;
  let cap = resample(clipped, CAP_POINTS);
  const passes = Math.round(Math.min(1, Math.max(0, params.round)) * MAX_SMOOTH_PASSES);
  for (let i = 0; i < passes; i++) cap = smooth(cap);

  const foldX = minX + w * (0.3 + r("fold") * 0.1);
  const foldY = lineY(foldX) - h * 0.08;

  return {
    cap,
    fold: { x: foldX, y: foldY, radius: w * params.foldSize },
  };
}

const STRIP_STEPS = 64;
const STRIP_SMOOTH_PASSES = 3;

const swellInMiddle = (t: number) => Math.sin(Math.PI * t);

// A strip of snow lying along one edge of a branch: `up` follows whichever edge faces the sky,
// `left` and `right` the edges facing those sides, and `center` lies on the face, centered on the spine,
// `thickness` wide. `shape` gives its depth along the stretch, 0..1; by default it swells in the middle and thins out at both ends.
export function edgeSnowStrip(
  spine: readonly SpinePoint[],
  edge: "up" | "left" | "right" | "center",
  params: BranchSnowParams,
  seed: number,
  key: string,
  shape: (t: number) => number = swellInMiddle,
  // 0..1 per point: how far the inner edge moves from its seat toward the center line; lobes fade out with it.
  tuck: (t: number) => number = () => 0,
  // Per point multiplier on the outer edge's whole distance from the center line, to round an end.
  outerScale: (t: number) => number = () => 1,
  // Per point seat, overriding `params.seat`.
  seatAt?: (t: number) => number
): Pt[] | null {
  if (spine.length < 2 || params.thickness <= 0) return null;
  const from = Math.min(1, Math.max(0, params.from));
  const to = Math.min(1, Math.max(from, params.to));
  if (to - from < 0.02) return null;

  const knots = [0, 1, 2, 3].map((i) => 1 + (seeded01(seed, `bsnow-${key}-${i}`) - 0.5) * 2 * params.uneven);
  const wave = (t: number) => {
    const f = t * (knots.length - 1);
    const i = Math.min(knots.length - 2, Math.floor(f));
    const k = f - i;
    return knots[i] + (knots[i + 1] - knots[i]) * (k * k * (3 - 2 * k));
  };

  const lumps = Math.max(0, Math.round(params.lumps));
  const lumpPhase = seeded01(seed, `bsnow-${key}-phase`);
  const otherPhase = seeded01(seed, `bsnow-${key}-phase-2`);
  const inner: Pt[] = [];
  const outer: Pt[] = [];
  for (let s = 0; s <= STRIP_STEPS; s++) {
    const t = s / STRIP_STEPS;
    const at = sampleSpine(spine, from + (to - from) * t);
    let nx = -at.dirY;
    let ny = at.dirX;
    const flip = edge === "up" ? ny > 0 : edge === "left" ? nx > 0 : nx < 0;
    if (flip) {
      nx = -nx;
      ny = -ny;
    }
    const half = at.w / 2;
    const profile = shape(t);
    const depth = at.w * params.thickness * profile * Math.max(0, wave(t));
    const k = Math.min(1, Math.max(0, tuck(t)));
    const lobe = (t * lumps + lumpPhase) % 1;
    const hang = half * params.lumpDepth * Math.sqrt(Math.sin(Math.PI * lobe)) * profile * (1 - k);
    if (edge === "center") {
      const otherLobe = (t * lumps + lumpPhase + 0.5 + otherPhase * 0.3) % 1;
      const otherHang = half * params.lumpDepth * Math.sqrt(Math.sin(Math.PI * otherLobe)) * profile;
      const left = depth / 2 + hang * 0.5;
      const right = depth / 2 + otherHang * 0.5;
      inner.push({ x: at.x - nx * left, y: at.y - ny * left });
      outer.push({ x: at.x + nx * right, y: at.y + ny * right });
      continue;
    }
    const seat = seatAt ? seatAt(t) : params.seat;
    const innerD = (half * (1 - seat) - hang) * (1 - k);
    const outerD = (half + depth) * outerScale(t);
    inner.push({ x: at.x + nx * innerD, y: at.y + ny * innerD });
    outer.push({ x: at.x + nx * outerD, y: at.y + ny * outerD });
  }

  let strip = [...inner, ...outer.reverse()];
  for (let i = 0; i < STRIP_SMOOTH_PASSES; i++) strip = smooth(strip);
  return strip;
}

// Snow banked against the trunk's right side: full depth at the ground, thinning to nothing at `to`.
// It starts below the ground line, past the trunk's rounded foot, so no bark shows under it; down there its
// inner edge tucks toward the trunk's center so it meets the foot's inward curve instead of leaving a gap.
export function trunkSnow(
  spine: readonly SpinePoint[],
  params: TrunkSnowParams,
  trunkBaseRound: number,
  seed: number,
  key = "trunk"
): Pt[] | null {
  if (spine.length < 2) return null;
  const base = spine[0];
  const next = spine[1];
  const len = Math.hypot(next.x - base.x, next.y - base.y) || 1;
  const sink = base.w * (trunkBaseRound + params.footDepth);
  const foot: SpinePoint = {
    x: base.x - ((next.x - base.x) / len) * sink,
    y: base.y - ((next.y - base.y) / len) * sink,
    w: base.w,
  };
  const extended = [foot, ...spine];
  const segments = spine.length;
  const shift = 1 / segments;
  const to = (1 + Math.min(1, Math.max(0, params.to)) * (segments - 1)) / segments;

  const taper = Math.max(0.2, params.taper);
  const shape = (t: number) => {
    const along = t * to;
    return along <= shift ? 1 : Math.pow(1 - (along - shift) / (to - shift), taper);
  };
  const tuck = (t: number) => {
    const along = t * to;
    return along >= shift ? 0 : 1 - along / shift;
  };
  const footRound = Math.min(1, Math.max(0, params.footRound));
  const outerScale = (t: number) => {
    const along = t * to;
    if (along >= shift || footRound <= 0) return 1;
    const u = 1 - along / shift;
    return 1 + (Math.sqrt(Math.max(0, 1 - u * u)) - 1) * footRound;
  };
  const seatAt = (t: number) => {
    const along = t * to;
    if (along <= shift) return params.seat;
    const f = Math.min(1, (along - shift) / Math.max(1e-6, to - shift));
    return params.seat + (params.seatTop - params.seat) * f;
  };
  return edgeSnowStrip(extended, params.edge ?? "right", { ...params, from: 0, to }, seed, key, shape, tuck, outerScale, seatAt);
}

// Keeps the part of `subject` inside the convex polygon `clip` (Sutherlandâ€“Hodgman).
function clipToConvex(subject: readonly Pt[], clip: readonly Pt[]): Pt[] {
  let area = 0;
  for (let i = 0; i < clip.length; i++) {
    const a = clip[i];
    const b = clip[(i + 1) % clip.length];
    area += a.x * b.y - b.x * a.y;
  }
  const sign = area >= 0 ? 1 : -1;

  let out: Pt[] = [...subject];
  for (let i = 0; i < clip.length && out.length; i++) {
    const a = clip[i];
    const b = clip[(i + 1) % clip.length];
    const side = (p: Pt) => sign * ((b.x - a.x) * (p.y - a.y) - (b.y - a.y) * (p.x - a.x));
    const input = out;
    out = [];
    for (let j = 0; j < input.length; j++) {
      const p = input[j];
      const q = input[(j + 1) % input.length];
      const sp = side(p);
      const sq = side(q);
      if (sp >= 0) out.push(p);
      if ((sp >= 0) !== (sq >= 0)) {
        const t = sp / (sp - sq);
        out.push({ x: p.x + (q.x - p.x) * t, y: p.y + (q.y - p.y) * t });
      }
    }
  }
  return out;
}

// Evenly spaced points around a closed polygon, so smoothing rounds every corner the same way.
function resample(poly: readonly Pt[], count: number): Pt[] {
  const n = poly.length;
  const lengths: number[] = [];
  let total = 0;
  for (let i = 0; i < n; i++) {
    const a = poly[i];
    const b = poly[(i + 1) % n];
    const d = Math.hypot(b.x - a.x, b.y - a.y);
    lengths.push(d);
    total += d;
  }
  if (total <= 0) return [...poly];

  const out: Pt[] = [];
  let edge = 0;
  let walked = 0;
  for (let k = 0; k < count; k++) {
    const target = (k / count) * total;
    while (edge < n - 1 && walked + lengths[edge] < target) {
      walked += lengths[edge];
      edge++;
    }
    const a = poly[edge];
    const b = poly[(edge + 1) % n];
    const t = lengths[edge] > 0 ? (target - walked) / lengths[edge] : 0;
    out.push({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
  }
  return out;
}

// One pass of neighbour averaging around a closed polygon; repeated passes round corners further.
function smooth(poly: readonly Pt[]): Pt[] {
  const n = poly.length;
  return poly.map((p, i) => {
    const a = poly[(i - 1 + n) % n];
    const b = poly[(i + 1) % n];
    return { x: (a.x + p.x * 2 + b.x) / 4, y: (a.y + p.y * 2 + b.y) / 4 };
  });
}
