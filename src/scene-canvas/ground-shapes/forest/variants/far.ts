import type { FarTreeVariant } from "../variants";

// Distant silhouettes and their snow anchors.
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
