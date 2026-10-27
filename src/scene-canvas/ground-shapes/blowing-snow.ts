// src/scene-canvas/ground-shapes/blowing-snow.ts

import { mixRgb, rgbaCss, seeded01, smoothstep01, type RGB } from "../modifiers/index";
import { CRYSTAL_VARIANTS, drawCrystal } from "../runtime/render/passes/ambient-particles/snowfall";
import type { ShapeCanvas } from "../shapes/types";
import type { ResolvedBlowingSnow } from "./types";

// Blobs per puff, so each reads as a soft clump rather than a dot.
const BLOBS = 3;
// Fog clouds gusting along the stream, independent of the puffs: clouds in flight, gaussians per cloud,
// and travel time relative to a puff's.
const HAZE_CLOUDS = 4;
const HAZE_PARTS = 4;
const HAZE_LIFE = 0.9;
// Crystal spin in radians per second, plus or minus.
const CRYSTAL_SPIN = 0.8;
// Share of the flight at which a sticking crystal lands, earliest and latest.
const STICK_LAND: readonly [number, number] = [0.4, 1];

const rgbCss = (c: RGB) => `rgb(${c.r}, ${c.g}, ${c.b})`;
const FADE_IN = 0.12;
const FADE_OUT = 0.12;
// How far past `to` a puff that doesn't stick keeps flying, as a share of the path.
const EXIT_OVERSHOOT = 1.3;
const GUST_EDGE = 0.08;

// Each puff is a pure function of time: per life it picks a lane in the fan and a size, then travels
// the curve with an ease-in (rushing toward the viewer), growing and fading as it goes.
export function drawBlowingSnow(
  p: ShapeCanvas,
  streams: readonly ResolvedBlowingSnow[],
  y: (row: number) => number,
  darkMode: boolean,
  timeSec: number
) {
  const ctx = p.drawingContext;
  ctx.save();
  for (const s of streams) {
    const a = { x: s.from.x, y: y(s.from.row) };
    const b = { x: s.to.x, y: y(s.to.row) };
    const c = s.curve ? { x: s.curve.x, y: y(s.curve.row) } : { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
    const toColor = darkMode ? s.darkColor : s.color;
    const fromColor = darkMode ? s.darkFromColor : s.fromColor;
    const gust = gustAt(s, timeSec);
    const sway = streamSway(s, timeSec) * s.sway * p.width;

    if (s.haze > 0) drawHaze(ctx, s, a, c, b, fromColor, darkMode ? s.darkHazeColor : s.hazeColor, gust, timeSec, p.width, p.height);

    // A flight, plus room for a stuck crystal to hold on the screen afterward.
    const cycleSec = s.life + (s.stick ? s.stick.holdSec[1] : 0);
    const jit = s.curveJitter * p.width;

    for (let n = 0; s.particles && n < s.count; n++) {
      const visible = smoothstep01((gust - seeded01(s.seed, `${n}|rank`)) / GUST_EDGE);
      if (visible <= 0.01) continue;

      const offset = n / s.count + seeded01(s.seed, "phase");
      const cycle = timeSec / cycleSec + offset;
      const local = (cycle - Math.floor(cycle)) * cycleSec;
      const key = `${s.seed}|${n}|${Math.floor(cycle)}`;
      // With bursts, a puff only flies if it launched during a spill, at the spill's density at that moment.
      if (s.bursts) {
        const launchSec = (Math.floor(cycle) - offset) * cycleSec;
        if (seeded01(key, "fire") >= burstDensity(s.bursts, s.seed, launchSec)) continue;
      }
      const stuck = s.stick !== undefined && seeded01(key, "stick") < s.stick.chance;
      // A stuck crystal lands partway through its flight, at a seeded point, and drifts off the path on the
      // way there, so landings scatter instead of piling up near the end.
      const landAt = stuck ? STICK_LAND[0] + (STICK_LAND[1] - STICK_LAND[0]) * seeded01(key, "land") : 1;
      const flightSec = s.life * landAt;
      const flying = local <= flightSec;
      if (!flying && !stuck) continue;
      const t = Math.min(1, local / s.life, landAt);
      // Puffs that don't stick carry on past `to`, leaving the frame before they fade.
      const u = Math.pow(t, 1.4) * (stuck ? 1 : EXIT_OVERSHOOT);
      const scatterK = stuck ? smoothstep01(t / landAt) : 0;
      const scatter = (s.stick?.scatter ?? 0) * Math.max(p.width, p.height);
      const sx = (seeded01(key, "sx") * 2 - 1) * scatter * scatterK;
      const sy = (seeded01(key, "sy") * 2 - 1) * scatter * scatterK;

      // Each flight bends through its own control point, so puffs take different paths between the same ends.
      const cp = { x: c.x + (seeded01(key, "cx") * 2 - 1) * jit, y: c.y + (seeded01(key, "cy") * 2 - 1) * jit };
      const lane = seeded01(key, "lane") * 2 - 1;
      // A stuck crystal keeps the stream's swing from the moment it landed.
      const swayNow = flying ? sway : streamSway(s, timeSec - (local - flightSec)) * s.sway * p.width;
      const at = (uu: number) => {
        const pos = quad(a, cp, b, uu);
        const tan = quadTangent(a, cp, b, uu);
        const len = Math.hypot(tan.x, tan.y) || 1;
        const spread = (s.spread[0] + (s.spread[1] - s.spread[0]) * uu) * p.width;
        // The whole stream swings sideways, more the farther a puff has traveled; each puff adds a small wobble.
        const off = lane * spread + Math.sin(timeSec * 1.7 + n) * spread * 0.15 * (flying ? 1 : 0) + swayNow * uu;
        return { x: pos.x - (tan.y / len) * off, y: pos.y + (tan.x / len) * off };
      };
      const onPath = at(u);
      const x = onPath.x + sx;
      const yy = onPath.y + sy;

      const sizeK = 0.7 + 0.6 * seeded01(key, "size");
      const r = ((s.size[0] + (s.size[1] - s.size[0]) * u) / 100) * p.height * sizeK;
      if (r < 0.3) continue;
      const variant = Math.floor(seeded01(key, "variant") * CRYSTAL_VARIANTS);
      const spin = (seeded01(key, "spin") - 0.5) * 2 * CRYSTAL_SPIN;
      const angle = seeded01(key, "rot") * Math.PI + spin * Math.min(local, flightSec);
      const crystalR = r * 0.9;

      if (!flying) {
        // Stuck on the screen: frozen where it landed, holding before it fades.
        const holdSec = s.stick!.holdSec[0] + (s.stick!.holdSec[1] - s.stick!.holdSec[0]) * seeded01(key, "hold");
        const v = (local - flightSec) / holdSec;
        if (v > 1) continue;
        ctx.globalAlpha = s.alpha * (1 - smoothstep01((v - 0.6) / 0.4)) * visible;
        drawCrystal(ctx, x, yy, crystalR, angle, variant, rgbCss(toColor));
        ctx.globalAlpha = 1;
        continue;
      }

      const fade = smoothstep01(t / FADE_IN) * (stuck ? 1 : smoothstep01((1 - t) / FADE_OUT));
      const alpha = s.alpha * fade * visible;
      if (alpha <= 0.01) continue;
      const color = mixRgb(fromColor, toColor, smoothstep01(t));
      // Past `flakeFrom`, the soft clump condenses into a crisp crystal.
      const flakeK = smoothstep01((t - s.flakeFrom) / Math.max(0.05, 1 - s.flakeFrom));
      const puffAlpha = alpha * (1 - flakeK);

      if (flakeK > 0.01) {
        ctx.globalAlpha = alpha * flakeK;
        drawCrystal(ctx, x, yy, crystalR * (0.6 + 0.4 * flakeK), angle, variant, rgbCss(color));
        ctx.globalAlpha = 1;
      }
      if (puffAlpha <= 0.01) continue;

      for (let i = 0; i < BLOBS; i++) {
        const bx = x + (seeded01(key, `bx${i}`) - 0.5) * r * 1.6;
        const by = yy + (seeded01(key, `by${i}`) - 0.5) * r * 0.9;
        const br = r * (0.55 + 0.45 * seeded01(key, `br${i}`));
        const g = ctx.createRadialGradient(bx, by, 0, bx, by, br);
        g.addColorStop(0, rgbaCss(color, puffAlpha));
        g.addColorStop(0.5, rgbaCss(color, puffAlpha * 0.55));
        g.addColorStop(1, rgbaCss(color, 0));
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(bx, by, br, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
  ctx.restore();
}

// Large uneven fog gusting along the stream: each cloud is a cluster of stretched gaussians that leaves
// the origin in the ground's color, jitters harder and fans out as it goes, and fades toward the viewer.
// With bursts it only shows around a spill.
function drawHaze(
  ctx: CanvasRenderingContext2D,
  s: ResolvedBlowingSnow,
  a: { x: number; y: number },
  c: { x: number; y: number },
  b: { x: number; y: number },
  fromColor: RGB,
  toColor: RGB,
  gust: number,
  timeSec: number,
  canvasW: number,
  canvasH: number
) {
  const life = s.life * HAZE_LIFE;
  const density = s.bursts ? burstDensity(s.bursts, s.seed, timeSec - life * 0.3) : 1;
  if (density <= 0.01) return;
  for (let n = 0; n < HAZE_CLOUDS; n++) {
    const cycle = timeSec / life + n / HAZE_CLOUDS + seeded01(s.seed, `haze${n}`);
    const t = cycle - Math.floor(cycle);
    const key = `${s.seed}|haze${n}|${Math.floor(cycle)}`;
    // Rushes out of the origin, then slows as it spreads.
    const u = 1 - (1 - t) * (1 - t);
    const pos = quad(a, c, b, u);
    const tan = quadTangent(a, c, b, u);
    const len = Math.hypot(tan.x, tan.y) || 1;
    const dir = { x: tan.x / len, y: tan.y / len };
    const lane = (seeded01(key, "lane") * 2 - 1) * (s.spread[0] + (s.spread[1] - s.spread[0]) * u) * canvasW * 1.5;
    const alpha = s.haze * Math.sin(Math.PI * Math.min(1, t * 1.15)) * density * gust;
    if (alpha <= 0.01) continue;
    const color = mixRgb(fromColor, toColor, smoothstep01(t * 1.4));
    const size = (s.hazeSize[0] + (s.hazeSize[1] - s.hazeSize[0]) * u) * canvasH;

    for (let i = 0; i < HAZE_PARTS; i++) {
      // Each part wanders around the cloud's center, more the farther out it is.
      const jitter = size * (0.15 + 0.6 * u);
      const ph = seeded01(key, `ph${i}`) * Math.PI * 2;
      const ox = (seeded01(key, `ox${i}`) - 0.5) * size * 1.2 + Math.sin(timeSec * 3.1 + ph) * jitter * 0.4;
      const oy = (seeded01(key, `oy${i}`) - 0.5) * size * 0.6 + Math.cos(timeSec * 2.3 + ph * 1.7) * jitter * 0.3;
      const cx = pos.x - dir.y * lane + dir.x * ox - dir.y * oy;
      const cy = pos.y + dir.x * lane + dir.y * ox + dir.x * oy;
      const r = size * (0.45 + 0.55 * seeded01(key, `r${i}`));
      const stretch = 1.4 + 0.8 * seeded01(key, `st${i}`);
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(Math.atan2(dir.y, dir.x) + (seeded01(key, `rot${i}`) - 0.5) * 0.8);
      ctx.scale(stretch, 1);
      const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r);
      const partAlpha = alpha * (0.5 + 0.5 * seeded01(key, `a${i}`));
      g.addColorStop(0, rgbaCss(color, partAlpha));
      g.addColorStop(0.45, rgbaCss(color, partAlpha * 0.45));
      g.addColorStop(1, rgbaCss(color, 0));
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }
}

function gustAt(s: ResolvedBlowingSnow, timeSec: number) {
  if (!s.gust) return 1;
  const w = (Math.PI * 2) / Math.max(1, s.gust.periodSec);
  const wave = 0.65 * Math.sin(timeSec * w + s.seed * 6.28) + 0.35 * Math.sin(timeSec * w * 2.3 + s.seed * 3.1);
  return s.gust.min + (1 - s.gust.min) * (0.5 + 0.5 * wave);
}

// 0 between spills; inside one, ramps up to 1 and back down. Each `every`-second window holds one spill
// of `duration` seconds at a seeded moment, so spills arrive at uneven intervals.
function burstDensity(bursts: Bursts, seed: number, atSec: number) {
  const longest = typeof bursts.duration === "number" ? bursts.duration : Math.max(...bursts.duration);
  let start: number;
  let index: number;
  if (typeof bursts.every === "number") {
    const every = Math.max(bursts.every, longest + 0.1);
    index = Math.floor(atSec / every);
    start = index * every + seeded01(seed, `burst${index}`) * (every - longest);
  } else {
    [start, index] = spillStartBefore(bursts.every, longest, seed, atSec);
  }
  const duration = spillDuration(bursts.duration, seed, index);
  const k = (atSec - start) / duration;
  if (k < 0 || k > 1) return 0;
  return Math.sin(Math.PI * k);
}

type Bursts = { every: number | readonly [number, number]; duration: number | readonly [number, number] };

function spillDuration(duration: Bursts["duration"], seed: number, index: number) {
  if (typeof duration === "number") return duration;
  return duration[0] + (duration[1] - duration[0]) * seeded01(seed, `dur${index}`);
}

// Spill starts for a ranged `every`: each gap is seeded within the range, so the sequence is the same on every
// run. Starts are cached per stream and extended as time moves forward. Gaps never fall below the longest spill.
const spillStarts = new Map<string, number[]>();

function spillStartBefore(range: readonly [number, number], longest: number, seed: number, atSec: number): [number, number] {
  const lo = Math.max(range[0], longest + 0.1);
  const hi = Math.max(lo, range[1]);
  const key = `${seed}|${lo}|${hi}`;
  let starts = spillStarts.get(key);
  if (!starts) {
    starts = [seeded01(seed, "first") * lo];
    spillStarts.set(key, starts);
  }
  while (starts[starts.length - 1] <= atSec) {
    const i = starts.length;
    starts.push(starts[i - 1] + lo + (hi - lo) * seeded01(seed, `gap${i}`));
  }
  // Last start at or before atSec.
  let a = 0;
  let b = starts.length - 1;
  while (a < b) {
    const m = (a + b + 1) >> 1;
    if (starts[m] <= atSec) a = m;
    else b = m - 1;
  }
  return starts[a] <= atSec ? [starts[a], a] : [-Infinity, -1];
}

// Sideways swing of the stream in -1..1: incommensurate sines so it never repeats on a beat, scaled by
// a slow uneven envelope so some stretches are calm and others swing hard.
function streamSway(s: ResolvedBlowingSnow, timeSec: number) {
  const t = timeSec + s.seed * 13.7;
  const swing = 0.55 * Math.sin(t * 0.9) + 0.3 * Math.sin(t * 1.63 + 1.1) + 0.15 * Math.sin(t * 2.71 + 2.3);
  const envelope = 0.5 + 0.5 * (0.6 * Math.sin(t * 0.21) + 0.4 * Math.sin(t * 0.37 + 0.8));
  return swing * envelope * envelope;
}

function quad(a: { x: number; y: number }, c: { x: number; y: number }, b: { x: number; y: number }, t: number) {
  const v = 1 - t;
  return { x: v * v * a.x + 2 * v * t * c.x + t * t * b.x, y: v * v * a.y + 2 * v * t * c.y + t * t * b.y };
}

function quadTangent(a: { x: number; y: number }, c: { x: number; y: number }, b: { x: number; y: number }, t: number) {
  return { x: 2 * (1 - t) * (c.x - a.x) + 2 * t * (b.x - c.x), y: 2 * (1 - t) * (c.y - a.y) + 2 * t * (b.y - c.y) };
}
