// src/scene-canvas/ground-shapes/forest/variants.ts

import type { RGB } from "../../modifiers/index";

// A point inside a tier's triangle: apex (0, 0), base corners (-1, 1) and (1, 1).
// x = y lies on the right edge, x = -y on the left edge.
export interface FarTreeTierPoint {
  x: number;
  y: number;
}

// Sizes are fractions of the whole tree's height. `base` lifts a tier off the ground.
// `apexX` shifts the apex sideways, in half-widths of the tier; default 0 (centered).
// The snow cap shares the tier's apex; its two lower corners sit inside the tier.
export interface FarTreeTier {
  base: number;
  w: number;
  h: number;
  apexX?: number;
  snow?: { left: FarTreeTierPoint; right: FarTreeTierPoint };
}

// Tiers are listed bottom to top; upper tiers draw over lower ones.
// `scale` sizes the variant against the forest's tree size; default 1.
// `trunk` is a bark rectangle from the ground up, behind the tiers, in fractions of the tree's height.
export interface FarTreeVariant {
  id: string;
  scale?: number;
  trunk?: { w: number; h: number };
  tiers: readonly FarTreeTier[];
}

export interface FarTreeColors {
  body: RGB;
  snow: RGB;
  trunk: RGB;
}

export const FAR_TREE_COLORS: FarTreeColors = {
  body: { r: 46, g: 74, b: 86 },
  snow: { r: 190, g: 200, b: 230 },
  trunk: { r: 52, g: 53, b: 62 },
};

export { FAR_TREE_VARIANTS } from "./variants/far";
export { MID_TREE_VARIANTS } from "./variants/mid";
