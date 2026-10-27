// src/scene-canvas/ground-shapes/puffs.ts

import { seeded01 } from "../modifiers/index";
import type { ShapeCanvas } from "../shapes/types";
import { cumulativeLengths, leftNormals, sampleLine } from "./ripples";
import type { ResolvedPuff } from "./types";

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
    if (puff.path.length < 2) continue;
    const line = sampleLine(puff.path, y, rowHeights);
    const normals = leftNormals(line);
    const lengths = cumulativeLengths(line);
    const color = darkMode ? puff.darkColor : puff.color;

    for (let n = 0; n < puff.count; n++) {
      // Puffs are staggered evenly through the life so some are always visible.
      const cycle = timeSec / puff.life + n / puff.count + seeded01(puff.seed, "phase");
      const k = cycle - Math.floor(cycle);
      const key = `${puff.seed}|${n}|${Math.floor(cycle)}`;
      const fade = Math.sin(Math.PI * k);
      if (fade <= 0.01) continue;

      const i = indexAt(lengths, seeded01(key, "along") * lengths[lengths.length - 1]);
      const s = line[i];
      const sign = puff.side === "left" ? 1 : puff.side === "right" ? -1 : seeded01(key, "side") < 0.5 ? 1 : -1;
      const d = sign * k * puff.drift * s.rowH * (0.5 + seeded01(key, "drift"));
      const scale = Math.sqrt(s.rowH / refRowH);
      const radius = ((puff.size[0] + (puff.size[1] - puff.size[0]) * seeded01(key, "size")) / 100) * p.height * scale;

      p.fill(color.r, color.g, color.b, Math.round(puff.alpha * fade * 255));
      p.circle(s.x + normals[i].x * d, s.y + normals[i].y * d, Math.max(0.8, radius * (0.6 + 0.4 * fade)) * 2);
    }
  }
  p.pop();
}

function indexAt(lengths: readonly number[], s: number) {
  let i = 0;
  while (i < lengths.length - 1 && lengths[i + 1] < s) i++;
  return i;
}
