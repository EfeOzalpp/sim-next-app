import type { FarTreeVariant } from "../variants";

// base/w/h are fractions of tree height; snow anchors use tier coordinates.
export const MID_3_SMALL: FarTreeVariant = {
  id: "mid-3-small",
  scale: 0.8,
  trunk: { w: 0.07, h: 0.18 },
  tiers: [
    { base: 0.12, w: 0.58, h: 0.4, snow: { left: { x: -0.42, y: 0.6 }, right: { x: 0.74, y: 0.74 } } },
    { base: 0.38, w: 0.46, h: 0.38, snow: { left: { x: -0.36, y: 0.58 }, right: { x: 0.7, y: 0.7 } } },
    { base: 0.62, w: 0.32, h: 0.38, snow: { left: { x: -0.32, y: 0.56 }, right: { x: 0.68, y: 0.68 } } },
  ],
};
