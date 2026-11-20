import type { FarTreeVariant } from "../variants";

// base/w/h are fractions of tree height; snow anchors use tier coordinates.
export const MID_SMALL: FarTreeVariant = {
  id: "mid-small",
  scale: 0.7,
  trunk: { w: 0.09, h: 0.22 },
  tiers: [
    { base: 0.16, w: 0.62, h: 0.56, snow: { left: { x: -0.4, y: 0.6 }, right: { x: 0.75, y: 0.75 } } },
    { base: 0.5, w: 0.44, h: 0.5, snow: { left: { x: -0.35, y: 0.6 }, right: { x: 0.72, y: 0.72 } } },
  ],
};
