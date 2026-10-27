// src/scene-canvas/ground-shapes/ripples.ts

import { seeded01 } from "../modifiers/index";
import type { ShapeCanvas } from "../shapes/types";
import type { ResolvedGroundPoint, ResolvedRipple } from "./types";

const SAMPLES_PER_SEGMENT = 16;
// Share of a ripple line's length that fades in at each end.
const END_FADE = 0.18;
// Per pass, plus/minus: where the ripple starts (share of reach), and how far its bright stretch
// and dash pattern slide along the path (share of the line's length).
const START_JITTER = 0.15;
const SLIDE_JITTER = 0.2;

export interface Sample {
  x: number;
  y: number;
  // Local row height in pixels: the perspective scale at this point.
  rowH: number;
}

// The path in screen space, sampled densely, each sample carrying its local row height.
export function sampleLine(path: readonly ResolvedGroundPoint[], y: (row: number) => number, rowHeights: readonly number[]): Sample[] {
  const rowH = (row: number) => rowHeights[Math.max(0, Math.min(rowHeights.length - 1, Math.floor(row)))] ?? 1;
  const out: Sample[] = [];
  for (let i = 1; i < path.length; i++) {
    const a = path[i - 1];
    const b = path[i];
    const c = b.curve ?? { x: (a.x + b.x) / 2, row: (a.row + b.row) / 2 };
    for (let s = i === 1 ? 0 : 1; s <= SAMPLES_PER_SEGMENT; s++) {
      const t = s / SAMPLES_PER_SEGMENT;
      const u = 1 - t;
      const x = u * u * a.x + 2 * u * t * c.x + t * t * b.x;
      const row = u * u * a.row + 2 * u * t * c.row + t * t * b.row;
      out.push({ x, y: y(row), rowH: rowH(row) });
    }
  }
  return out;
}

// Unit normals pointing to the left of travel (screen y points down, so "left" of a rightward path is up).
export function leftNormals(line: readonly Sample[]) {
  return line.map((_, i) => {
    const a = line[Math.max(0, i - 1)];
    const b = line[Math.min(line.length - 1, i + 1)];
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const len = Math.hypot(dx, dy) || 1;
    return { x: dy / len, y: -dx / len };
  });
}

// Draws every ripple of one layer for the current time.
export function drawRipples(
  p: ShapeCanvas,
  ripples: readonly ResolvedRipple[],
  y: (row: number) => number,
  rowHeights: readonly number[],
  darkMode: boolean,
  timeSec: number
) {
  const refRowH = rowHeights[rowHeights.length - 1] || 1;

  p.push();
  p.noFill();
  p.drawingContext.lineCap = "round";
  for (const ripple of ripples) {
    if (ripple.path.length < 2) continue;
    const line = sampleLine(ripple.path, y, rowHeights);
    const normals = leftNormals(line);
    // Dashes are laid out along the path itself, which never changes, so each one stays attached to its
    // spot and only moves outward; the offset copy stretches and shrinks around bends as it travels.
    const lengths = cumulativeLengths(line);
    const color = darkMode ? ripple.darkColor : ripple.color;
    const sides = ripple.side === "both" ? [1, -1] : ripple.side === "left" ? [1] : [-1];

    for (const sign of sides) {
      for (let n = 0; n < ripple.lines; n++) {
        // Progress of this ripple from the path (0) to its full reach (1); each pass gets a fresh dash pattern.
        // Lines on one side stay evenly staggered so their dashes never stack into one solid line.
        const cycle = timeSec / ripple.period + n / ripple.lines + seeded01(ripple.seed, `${sign}|phase`);
        const k = cycle - Math.floor(cycle);
        const pass = Math.floor(cycle);
        const fade = Math.sin(Math.PI * k);
        if (fade <= 0.01) continue;

        const key = `${ripple.seed}|${sign}|${n}|${pass}`;
        const startK = (seeded01(key, "start") - 0.5) * 2 * START_JITTER;
        const offset = line.map((s, i) => {
          const d = sign * (k + startK) * ripple.reach * s.rowH;
          return { x: s.x + normals[i].x * d, y: s.y + normals[i].y * d, rowH: s.rowH };
        });
        drawDashes(p, offset, lengths, ripple, color, fade, refRowH, p.width, p.height, key);
      }
    }
  }
  p.pop();
}

export function cumulativeLengths(line: readonly Sample[]) {
  const out = [0];
  for (let i = 1; i < line.length; i++) {
    out.push(out[i - 1] + Math.hypot(line[i].x - line[i - 1].x, line[i].y - line[i - 1].y));
  }
  return out;
}

// Walks the offset line, alternating seeded dashes and gaps, fading toward both ends of the line.
// `lengths` are distances along the original path, so dash positions don't drift as the offset changes.
function drawDashes(
  p: ShapeCanvas,
  line: readonly Sample[],
  lengths: readonly number[],
  ripple: ResolvedRipple,
  color: { r: number; g: number; b: number },
  fade: number,
  refRowH: number,
  canvasW: number,
  canvasH: number,
  key: string
) {
  const total = lengths[lengths.length - 1];
  if (total <= 0) return;

  // This pass's bright stretch sits off-center by `slide`; dashes begin anywhere within one dash + gap.
  const slide = (seeded01(key, "slide") - 0.5) * 2 * SLIDE_JITTER;
  const fadeFrom = Math.max(0, slide);
  const fadeTo = Math.min(1, 1 + slide);
  let i = 0;
  let dashIndex = 0;
  let s = seeded01(key, "phase") * (ripple.dash[0] + ripple.dash[1]) * canvasW;
  while (s < total) {
    const at = Math.min(line.length - 1, i);
    const scale = line[at].rowH / refRowH;
    // Dashes shrink gentler than rows do, so the ones near the horizon stay readable.
    const dashScale = Math.sqrt(scale);
    const dashLen = ripple.dash[0] * canvasW * dashScale * (0.5 + seeded01(key, `d${dashIndex}`));
    const gapLen = ripple.dash[1] * canvasW * dashScale * (0.5 + seeded01(key, `g${dashIndex}`));
    const end = Math.min(total, s + dashLen);

    const mid = ((s + end) / 2 / total - fadeFrom) / Math.max(0.1, fadeTo - fadeFrom);
    const endFade = Math.min(1, mid / END_FADE, (1 - mid) / END_FADE);
    const a = ripple.alpha * fade * Math.max(0, endFade);
    if (a > 0.01) {
      p.stroke(color.r, color.g, color.b, Math.round(a * 255));
      p.strokeWeight(Math.max(0.6, (ripple.width / 100) * canvasH * scale));
      p.beginShape();
      while (i < line.length - 1 && lengths[i + 1] < s) i++;
      p.vertex(...pointAt(line, lengths, i, s));
      let j = i;
      while (j < line.length - 1 && lengths[j + 1] < end) {
        j++;
        p.vertex(line[j].x, line[j].y);
      }
      p.vertex(...pointAt(line, lengths, j, end));
      p.endShape();
    }
    s = end + gapLen;
    dashIndex++;
    while (i < line.length - 1 && lengths[i + 1] < s) i++;
  }
}

function pointAt(line: readonly Sample[], lengths: readonly number[], i: number, s: number): [number, number] {
  const a = line[i];
  const b = line[Math.min(line.length - 1, i + 1)];
  const span = lengths[Math.min(lengths.length - 1, i + 1)] - lengths[i];
  const t = span > 0 ? Math.max(0, Math.min(1, (s - lengths[i]) / span)) : 0;
  return [a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t];
}
