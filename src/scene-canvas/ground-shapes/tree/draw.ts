// src/scene-canvas/ground-shapes/tree/draw.ts

import { seeded01 } from "../../modifiers/index";
import type { ShapeCanvas, ShapeDrawOptions } from "../../shapes/types";
import { shapeLifecycle, shapeProjection, shapeStyle } from "../../shapes/options";
import { clamp01, horizonY, rowToY } from "../shared/geometry";
import { drawLoneTree, type TreeLight } from "./lone-tree";
import type { LoneTreePayload } from "./types";

interface Baked {
  key: string;
  canvas: HTMLCanvasElement;
  // The tree's base point inside the bitmap, in device pixels.
  baseX: number;
  baseY: number;
}

const baked = new WeakMap<LoneTreePayload, Baked>();

// Room around the tree's height box for branches that reach past it, as a share of tree height.
const BAKE_PAD_K = 0.6;
// Horizontal distance to the light, as a share of canvas width, at which the trunk is fully side-lit.
const LIGHT_SPAN_K = 0.25;
// How far the light must move, as a share of canvas width, before the tree re-bakes.
const LIGHT_STEP_K = 0.02;

// The tree bakes once per size, mode and light position; each frame only places the bitmap at its base and applies the sway.
export function drawLoneTreeItem(p: ShapeCanvas, payload: LoneTreePayload, opts: ShapeDrawOptions = {}) {
  const projection = shapeProjection(opts);
  const style = shapeStyle(opts);
  const { rowOffsetY, rowHeights } = projection;
  if (!rowOffsetY?.length || !rowHeights?.length || typeof document === "undefined") return;

  const target = p.drawingContext;
  const t = target.getTransform();
  const scale = t.a || 1;
  const dark = style.darkMode === true;
  const baseY = rowToY(payload.at.row, rowOffsetY, rowHeights);
  const light = style.lightCtx;
  const lightSide = light
    ? Math.round(Math.max(-1, Math.min(1, (light.sourceX - payload.at.x) / (p.width * LIGHT_SPAN_K))) * 20) / 20
    : null;

  const step = Math.max(1, p.width * LIGHT_STEP_K);
  const lightKey = light ? `${Math.round(light.sourceX / step)},${Math.round(light.sourceY / step)}` : "-";
  const key = [p.height, scale, dark ? 1 : 0, lightSide ?? "-", lightKey].join("|");

  let entry = baked.get(payload);
  if (!entry || entry.key !== key) {
    const horizon = horizonY(rowOffsetY, rowHeights);
    const treeLight: TreeLight | null = light
      ? {
          ctx: { ...light, sourceX: light.sourceX - payload.at.x, sourceY: light.sourceY - baseY },
          elevation: clamp01((horizon - light.sourceY) / Math.max(1, horizon)),
        }
      : null;
    entry = bakeLoneTree(p, payload, dark, scale, lightSide, treeLight, key) ?? undefined;
    if (!entry) return;
    baked.set(payload, entry);
  }

  const x = payload.at.x * scale + t.e;
  const y = baseY * scale + t.f;
  const time = (shapeLifecycle(opts).timeMs ?? p.millis()) / 1000;
  const sway = payload.sway;
  const angle = sway ? sway.amp * Math.sin((time * sway.hz + seeded01(payload.seed, "sway")) * Math.PI * 2) : 0;

  target.save();
  target.setTransform(1, 0, 0, 1, 0, 0);
  target.translate(x, y);
  target.rotate(angle);
  target.drawImage(entry.canvas, -entry.baseX, -entry.baseY);
  target.restore();
}

function bakeLoneTree(
  p: ShapeCanvas,
  payload: LoneTreePayload,
  dark: boolean,
  scale: number,
  lightSide: number | null,
  light: TreeLight | null,
  key: string
): Baked | null {
  const H = payload.size * p.height;
  const pad = H * BAKE_PAD_K;
  const side = Math.ceil((H + pad * 2) * scale);
  if (side <= 0) return null;

  const canvas = document.createElement("canvas");
  canvas.width = side;
  canvas.height = side;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const baseX = (H / 2 + pad) * scale;
  const baseY = (H + pad) * scale;
  ctx.setTransform(scale, 0, 0, scale, baseX, baseY);
  drawLoneTree(ctx, 0, 0, H, dark ? payload.darkColors : payload.colors, payload.variant, payload.seed, lightSide, light);
  return { key, canvas, baseX, baseY };
}
