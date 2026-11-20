// src/scene-canvas/ground-shapes/puffs.ts

import { seeded01 } from "../modifiers/index";
import type { ShapeCanvas } from "../shapes/types";
import { cumulativeLengths, leftNormals, sampleLine, type Sample } from "./water-path";
import { burstDensity } from "./shared/burst-timing";
import { puffMotionAt } from "./puff-motion";
import { prepareRippleZoneGeometry, type RippleZoneGeometry } from "./ripple-zone-geometry";
import { rippleZoneBandAt } from "./ripple-zone-timing";
import type { ResolvedPuff } from "./types";

const paths = new WeakMap<readonly Sample[], { normals: { x: number; y: number }[]; lengths: number[] }>();

function preparePath(line: readonly Sample[]) {
  const cached = paths.get(line);
  if (cached) return cached;
  const result = { normals: leftNormals(line), lengths: cumulativeLengths(line) };
  paths.set(line, result);
  return result;
}

const bankPaths = new WeakMap<RippleZoneGeometry, Map<string, { line: Sample[]; normals: { x: number; y: number }[]; lengths: number[] }>>();

function prepareBank(puff: ResolvedPuff, y: (row: number) => number, rows: readonly number[]) {
  const { ripple, side } = puff.zone!;
  const geometry = prepareRippleZoneGeometry(ripple, y, rows);
  let sides = bankPaths.get(geometry);
  if (!sides) { sides = new Map(); bankPaths.set(geometry, sides); }
  const cached = sides.get(side);
  if (cached) return cached;
  const rowTops = rows.map((_, i) => y(i));
  const heightAt = (py: number) => {
    let lo = 0, hi = rowTops.length;
    while (lo < hi) { const mid = (lo + hi) >>> 1; if (rowTops[mid] <= py) lo = mid + 1; else hi = mid; }
    const i = Math.max(0, lo - 1), h = rows[i] || 1;
    const t = Math.max(0, Math.min(1, (py - rowTops[i]) / h));
    return h + ((rows[Math.min(i + 1, rows.length - 1)] || h) - h) * t;
  };
  const line: Sample[] = [], normals: { x: number; y: number }[] = [], lengths: number[] = [];
  let distance = 0;
  for (const branch of geometry.banks[side]) {
    if (branch.length < 2) continue;
    const samples = branch.map(point => ({ ...point, rowH: heightAt(point.y) }));
    const localLengths = cumulativeLengths(samples);
    line.push(...samples); normals.push(...leftNormals(samples));
    lengths.push(...localLengths.map(value => value + distance));
    distance += localLengths[localLengths.length - 1];
  }
  const result = { line, normals, lengths };
  sides.set(side, result);
  return result;
}

// Each puff is a pure function of time: a seeded spot on the path per life, drifting off it while
// it swells, then shrinks and fades before respawning somewhere new.
export function drawPuffs(
  p: ShapeCanvas,
  puffs: readonly ResolvedPuff[],
  y: (row: number) => number,
  rowHeights: readonly number[],
  darkMode: boolean,
  timeSec: number
) {
  const refRowH = rowHeights[rowHeights.length - 1] || 1;

  p.push();
  p.noStroke();
  for (const puff of puffs) {
    if (!puff.zone && puff.path.length < 2) continue;
    const wave = puff.zone ? rippleZoneBandAt(puff.zone.ripple, puff.zone.side === "left" ? 0 : puff.zone.ripple.lines - 1, timeSec) : null;
    if (wave && wave.phase !== "splash") continue;
    const independentLine = puff.zone ? null : sampleLine(puff.path, y, rowHeights);
    const { line, normals, lengths } = puff.zone ? prepareBank(puff, y, rowHeights)
      : { line: independentLine!, ...preparePath(independentLine!) };
    if (line.length < 2) continue;
    const color = darkMode ? puff.darkColor : puff.color;

    for (let n = 0; n < puff.count; n++) {
      let k: number;
      let key: string;
      if (wave) {
        key = `${puff.seed}|${n}|wave${wave.index}`;
        const delay = n / puff.count * 0.35 + seeded01(key, "delay") * 0.1;
        if (wave.progress <= delay) continue;
        // Fit the spray into the selected splash duration so retreat starts after it clears.
        k = (wave.progress - delay) / (1 - delay);
      } else {
        // Independent emitters retain their own life and burst timing.
        const phase = n / puff.count + seeded01(puff.seed, "phase");
        const cycle = timeSec / puff.life + phase;
        k = cycle - Math.floor(cycle);
        key = `${puff.seed}|${n}|${Math.floor(cycle)}`;
        if (puff.bursts) {
          const launchSec = (Math.floor(cycle) - phase) * puff.life;
          if (seeded01(key, "fire") >= burstDensity(puff.bursts, puff.seed, launchSec)) continue;
        }
      }
      const fade = Math.sin(Math.PI * k);
      if (fade <= 0.01) continue;

      const range = puff.zone?.along ?? [0, 1];
      const from = Math.max(0, Math.min(1, Math.min(range[0], range[1])));
      const to = Math.max(from, Math.min(1, Math.max(range[0], range[1])));
      const i = indexAt(lengths, (from + seeded01(key, "along") * (to - from)) * lengths[lengths.length - 1]);
      const s = line[i];
      const sign = puff.side === "left" ? 1 : puff.side === "right" ? -1 : seeded01(key, "side") < 0.5 ? 1 : -1;
      const d = sign * k * puff.drift * s.rowH * (0.5 + seeded01(key, "drift"));
      const scale = Math.sqrt(s.rowH / refRowH);
      const radius = ((puff.size[0] + (puff.size[1] - puff.size[0]) * seeded01(key, "size")) / 100) * p.height * scale;

      const motion = puff.motion ? puffMotionAt(puff.motion, k, seeded01(key, "cx") * 2 - 1, seeded01(key, "cy") * 2 - 1) : null;
      const x = s.x + (motion ? motion.x * s.rowH : normals[i].x * d);
      const yy = s.y + (motion ? motion.y * s.rowH : normals[i].y * d);
      p.fill(color.r, color.g, color.b, Math.round(puff.alpha * fade * 255));
      p.circle(x, yy, Math.max(0.8, radius * (0.6 + 0.4 * fade)) * 2);
    }
  }
  p.pop();
}

function indexAt(lengths: readonly number[], s: number) {
  let i = 0;
  while (i < lengths.length - 1 && lengths[i + 1] < s) i++;
  return i;
}
