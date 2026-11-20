import type { FarTreeVariant } from "../variants";

// base/w/h are fractions of tree height; snow anchors use tier coordinates.
export const MID_3: FarTreeVariant = {
  id: "mid-3",
  scale: 1.05,
  trunk: { w: 0.07, h: 0.18 },
  tiers: [
    { base: 0.12, w: 0.64, h: 0.4, snow: { left: { x: -0.45, y: 0.6 }, right: { x: 0.75, y: 0.75 } } },
    { base: 0.38, w: 0.52, h: 0.38, snow: { left: { x: -0.4, y: 0.6 }, right: { x: 0.72, y: 0.72 } } },
    { base: 0.62, w: 0.38, h: 0.38, snow: { left: { x: -0.35, y: 0.6 }, right: { x: 0.7, y: 0.7 } } },
  ],
};
