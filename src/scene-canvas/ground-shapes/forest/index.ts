// src/scene-canvas/ground-shapes/forest/index.ts

import { mixRgb, pick, seeded01, type RGB } from "../../modifiers/index";
import type { ShapeCanvas } from "../../shapes/types";
import type { ResolvedForest } from "../types";
import { drawFarTree } from "./draw-tree";
import { jitterTiers } from "./jitter";
import { paintTreeGrounding } from "./grounding";
import { FAR_TREE_COLORS, FAR_TREE_VARIANTS, MID_TREE_VARIANTS, type FarTreeColors } from "./variants";

// Up to about 3.6 degrees either way.
const MAX_LEAN = 0.0625;

// Per tree set: its variants and default tree height as a fraction of canvas height.
const TREE_SETS = {
  far: { variants: FAR_TREE_VARIANTS, size: 0.034 },
  mid: { variants: MID_TREE_VARIANTS, size: 0.07 },
};

// At depth 10 the haze fully replaces the tree colors, per mode.
const DEPTH_HAZE: Record<"light" | "dark", RGB> = {
  light: { r: 236, g: 240, b: 246 },
  dark: { r: 112, g: 122, b: 172 },
};

function colorsAtDepth(depth: number, darkMode: boolean): FarTreeColors {
  if (depth <= 0) return FAR_TREE_COLORS;
  const haze = DEPTH_HAZE[darkMode ? "dark" : "light"];
  const k = Math.max(0, Math.min(1, depth / 10));
  return {
    body: mixRgb(FAR_TREE_COLORS.body, haze, k),
    snow: mixRgb(FAR_TREE_COLORS.snow, haze, k),
    trunk: mixRgb(FAR_TREE_COLORS.trunk, haze, k),
  };
}

// Placeholder: `count` trees spread along the line, to be replaced by the placed forest.
export function paintForest(p: ShapeCanvas, forest: ResolvedForest, y: (row: number) => number, darkMode = false) {
  const set = TREE_SETS[forest.trees];
  const palette = colorsAtDepth(forest.depth, darkMode);
  const snow = (darkMode ? forest.darkSnowColor ?? forest.snowColor : forest.snowColor) ?? palette.snow;
  const colors = { ...palette, snow };
  const size = (forest.size ?? set.size) * p.height;
  const line = forest.line.map((pt) => ({ x: pt.x, y: y(pt.row) }));
  const trees = Array.from({ length: forest.count }, (_, i) => {
    const rand = (key: string) => seeded01(forest.seed, `${i}|${key}`);
    const variant = pick(set.variants, rand("variant"));
    const lean = (rand("lean") - 0.5) * MAX_LEAN * 2;
    const along = (i + 0.5 + (rand("gap") - 0.5) * 0.95) / forest.count;
    const at = pointAlong(line, along);
    const tiers = jitterTiers(variant, forest.seed, i);
    const buriedCanopy = forest.trees === "mid" && rand("buried-canopy") < 0.35;
    if (buriedCanopy && tiers.length) {
      // Extend the lowest boughs down to the snow without moving their apex or the upper tiers.
      tiers[0] = { ...tiers[0], h: tiers[0].h + tiers[0].base, base: 0 };
    }
    const trunk = buriedCanopy ? undefined : variant.trunk;
    return { at, tiers, trunk, buriedCanopy, lean, size: size * (variant.scale ?? 1), bark: rand("bark"), base: rand("trunk-base"), soft: rand("trunk-soft") < 0.45, grounding: rand("grounding") };
  });
  // All contact shadows go behind the trees, so they cannot darken a neighboring trunk.
  if (forest.trees === "mid") {
    for (const tree of trees) {
      const buried = tree.buriedCanopy ? tree.size * 0.025 : (tree.trunk?.h ?? 0) * tree.size * (0.1 + tree.bark * 0.18);
      const canopyWidth = tree.buriedCanopy ? tree.tiers[0].w * tree.size : 0;
      paintTreeGrounding(p, tree.at.x, tree.at.y - buried, tree.size, tree.grounding, forest.depth, darkMode, canopyWidth);
    }
  }
  for (const tree of trees) {
    drawFarTree(p, tree.tiers, colors, tree.at.x, tree.at.y, tree.size, tree.lean, tree.trunk, forest.trees === "mid", tree.bark, tree.base, tree.soft, tree.buriedCanopy);
  }
}

// The point at fraction `t` of the polyline's on-screen length.
function pointAlong(line: readonly { x: number; y: number }[], t: number) {
  const lengths = line.slice(1).map((pt, i) => Math.hypot(pt.x - line[i].x, pt.y - line[i].y));
  let remaining = Math.max(0, Math.min(1, t)) * lengths.reduce((a, b) => a + b, 0);
  for (let i = 0; i < lengths.length; i++) {
    if (remaining <= lengths[i] || i === lengths.length - 1) {
      const k = lengths[i] > 0 ? Math.min(1, remaining / lengths[i]) : 0;
      return { x: line[i].x + (line[i + 1].x - line[i].x) * k, y: line[i].y + (line[i + 1].y - line[i].y) * k };
    }
    remaining -= lengths[i];
  }
  return line[0];
}
