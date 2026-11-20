// src/scene-canvas/ground-shapes/tree/geometry.ts

import type { Pt } from "../shared/geometry";
import type { SpinePoint } from "./skeleton";

const BASE_ROUND_STEPS = 10;
const CORNER_STEPS = 4;

// A closed polygon with each corner replaced by a curve; `round` 0 keeps sharp corners, 1 rounds them fully.
export function roundedPolygon(corners: readonly Pt[], round: number): Pt[] {
  const n = corners.length;
  const k = Math.min(1, Math.max(0, round)) * 0.5;
  if (n < 3 || k === 0) return corners.map((c) => ({ ...c }));

  const out: Pt[] = [];
  for (let i = 0; i < n; i++) {
    const prev = corners[(i - 1 + n) % n];
    const c = corners[i];
    const next = corners[(i + 1) % n];
    const ax = c.x + (prev.x - c.x) * k;
    const ay = c.y + (prev.y - c.y) * k;
    const bx = c.x + (next.x - c.x) * k;
    const by = c.y + (next.y - c.y) * k;
    for (let s = 0; s <= CORNER_STEPS; s++) {
      const t = s / CORNER_STEPS;
      const m = 1 - t;
      out.push({
        x: m * m * ax + 2 * m * t * c.x + t * t * bx,
        y: m * m * ay + 2 * m * t * c.y + t * t * by,
      });
    }
  }
  return out;
}

// Closed outline around the spine: left side going up, right side coming back down,
// then a half-ellipse along the bottom so the base reads as a cylinder seen slightly from above.
export function trunkOutline(spine: readonly SpinePoint[], baseRound = 0): Pt[] {
  const n = spine.length;
  if (n < 2) return [];

  const left: Pt[] = [];
  const right: Pt[] = [];
  const normals: Pt[] = [];

  for (let i = 0; i < n; i++) {
    const prev = spine[Math.max(0, i - 1)];
    const next = spine[Math.min(n - 1, i + 1)];
    const dx = next.x - prev.x;
    const dy = next.y - prev.y;
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len;
    const ny = dx / len;
    normals.push({ x: nx, y: ny });

    const pt = spine[i];
    const half = pt.w / 2;
    left.push({ x: pt.x - nx * half, y: pt.y - ny * half });
    right.push({ x: pt.x + nx * half, y: pt.y + ny * half });
  }

  const outline = [...left, ...right.reverse()];
  if (baseRound <= 0) return outline;

  const base = spine[0];
  const half = base.w / 2;
  const depth = base.w * baseRound;
  const { x: nx, y: ny } = normals[0];
  const downX = -ny;
  const downY = nx;

  for (let j = 1; j < BASE_ROUND_STEPS; j++) {
    const a = (j / BASE_ROUND_STEPS) * Math.PI;
    const side = Math.cos(a) * half;
    const drop = Math.sin(a) * depth;
    outline.push({
      x: base.x + nx * side + downX * drop,
      y: base.y + ny * side + downY * drop,
    });
  }

  return outline;
}
