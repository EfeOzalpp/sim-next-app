// src/scene-canvas/ground-shapes/far-forest/variants.ts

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

export const FAR_TREE_VARIANTS: readonly FarTreeVariant[] = [
  { id: "a", tiers: [{ base: 0, w: 0.7, h: 1, snow: { left: { x: -0.4, y: 0.62 }, right: { x: 0.8, y: 0.8 } } }] },
  { id: "b", tiers: [{ base: 0, w: 0.5, h: 1, snow: { left: { x: -0.55, y: 0.7 }, right: { x: 0.85, y: 0.85 } } }] },
  {
    id: "pine",
    tiers: [
      { base: 0, w: 0.62, h: 0.6, snow: { left: { x: -0.45, y: 0.6 }, right: { x: 0.75, y: 0.75 } } },
      { base: 0.38, w: 0.46, h: 0.62, snow: { left: { x: -0.35, y: 0.55 }, right: { x: 0.7, y: 0.7 } } },
    ],
  },
  { id: "small-a", scale: 0.6, tiers: [{ base: 0, w: 0.65, h: 1, snow: { left: { x: -0.45, y: 0.65 }, right: { x: 0.8, y: 0.8 } } }] },
  { id: "small-b", scale: 0.7, tiers: [{ base: 0, w: 0.55, h: 1, snow: { left: { x: -0.3, y: 0.55 }, right: { x: 0.75, y: 0.75 } } }] },
  {
    id: "small-pine",
    scale: 0.65,
    tiers: [
      { base: 0, w: 0.6, h: 0.6, snow: { left: { x: -0.4, y: 0.6 }, right: { x: 0.75, y: 0.75 } } },
      { base: 0.4, w: 0.44, h: 0.6, snow: { left: { x: -0.35, y: 0.6 }, right: { x: 0.75, y: 0.75 } } },
    ],
  },
  {
    id: "pine-3",
    scale: 1.15,
    tiers: [
      { base: 0, w: 0.62, h: 0.45, snow: { left: { x: -0.45, y: 0.6 }, right: { x: 0.75, y: 0.75 } } },
      { base: 0.3, w: 0.5, h: 0.42, snow: { left: { x: -0.4, y: 0.6 }, right: { x: 0.72, y: 0.72 } } },
      { base: 0.58, w: 0.36, h: 0.42, snow: { left: { x: -0.35, y: 0.6 }, right: { x: 0.7, y: 0.7 } } },
    ],
  },
  {
    id: "pine-3-slim",
    scale: 1.05,
    tiers: [
      { base: 0, w: 0.5, h: 0.42, snow: { left: { x: -0.35, y: 0.55 }, right: { x: 0.7, y: 0.7 } } },
      { base: 0.32, w: 0.4, h: 0.4, snow: { left: { x: -0.45, y: 0.65 }, right: { x: 0.75, y: 0.75 } } },
      { base: 0.6, w: 0.3, h: 0.4, snow: { left: { x: -0.3, y: 0.55 }, right: { x: 0.7, y: 0.7 } } },
    ],
  },
];

// Nearer trees: bigger, more tiers, standing on visible bark.
export const MID_TREE_VARIANTS: readonly FarTreeVariant[] = [
  {
    id: "mid-2",
    trunk: { w: 0.08, h: 0.2 },
    tiers: [
      { base: 0.14, w: 0.66, h: 0.5, snow: { left: { x: -0.45, y: 0.6 }, right: { x: 0.75, y: 0.75 } } },
      { base: 0.46, w: 0.48, h: 0.54, snow: { left: { x: -0.4, y: 0.6 }, right: { x: 0.72, y: 0.72 } } },
    ],
  },
  {
    id: "mid-3",
    scale: 1.05,
    trunk: { w: 0.07, h: 0.18 },
    tiers: [
      { base: 0.12, w: 0.64, h: 0.4, snow: { left: { x: -0.45, y: 0.6 }, right: { x: 0.75, y: 0.75 } } },
      { base: 0.38, w: 0.52, h: 0.38, snow: { left: { x: -0.4, y: 0.6 }, right: { x: 0.72, y: 0.72 } } },
      { base: 0.62, w: 0.38, h: 0.38, snow: { left: { x: -0.35, y: 0.6 }, right: { x: 0.7, y: 0.7 } } },
    ],
  },
  {
    id: "mid-3-slim",
    scale: 0.95,
    trunk: { w: 0.06, h: 0.2 },
    tiers: [
      { base: 0.14, w: 0.5, h: 0.38, snow: { left: { x: -0.35, y: 0.55 }, right: { x: 0.7, y: 0.7 } } },
      { base: 0.4, w: 0.42, h: 0.36, snow: { left: { x: -0.45, y: 0.65 }, right: { x: 0.75, y: 0.75 } } },
      { base: 0.64, w: 0.3, h: 0.36, snow: { left: { x: -0.3, y: 0.55 }, right: { x: 0.7, y: 0.7 } } },
    ],
  },
  {
    id: "mid-4",
    scale: 1.3,
    trunk: { w: 0.06, h: 0.16 },
    tiers: [
      { base: 0.1, w: 0.62, h: 0.32, snow: { left: { x: -0.45, y: 0.6 }, right: { x: 0.75, y: 0.75 } } },
      { base: 0.3, w: 0.52, h: 0.3, snow: { left: { x: -0.4, y: 0.6 }, right: { x: 0.72, y: 0.72 } } },
      { base: 0.5, w: 0.42, h: 0.28, snow: { left: { x: -0.4, y: 0.6 }, right: { x: 0.72, y: 0.72 } } },
      { base: 0.68, w: 0.3, h: 0.32, snow: { left: { x: -0.35, y: 0.6 }, right: { x: 0.7, y: 0.7 } } },
    ],
  },
  {
    id: "mid-small",
    scale: 0.7,
    trunk: { w: 0.09, h: 0.22 },
    tiers: [
      { base: 0.16, w: 0.62, h: 0.56, snow: { left: { x: -0.4, y: 0.6 }, right: { x: 0.75, y: 0.75 } } },
      { base: 0.5, w: 0.44, h: 0.5, snow: { left: { x: -0.35, y: 0.6 }, right: { x: 0.72, y: 0.72 } } },
    ],
  },
  {
    id: "mid-3-small",
    scale: 0.8,
    trunk: { w: 0.07, h: 0.18 },
    tiers: [
      { base: 0.12, w: 0.58, h: 0.4, snow: { left: { x: -0.42, y: 0.6 }, right: { x: 0.74, y: 0.74 } } },
      { base: 0.38, w: 0.46, h: 0.38, snow: { left: { x: -0.36, y: 0.58 }, right: { x: 0.7, y: 0.7 } } },
      { base: 0.62, w: 0.32, h: 0.38, snow: { left: { x: -0.32, y: 0.56 }, right: { x: 0.68, y: 0.68 } } },
    ],
  },
];
