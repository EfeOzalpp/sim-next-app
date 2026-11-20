import type { FarTreeVariant } from "../variants";

// base/w/h are fractions of tree height; snow anchors use tier coordinates.
export const MID_2: FarTreeVariant = {
  id: "mid-2",
  trunk: { w: 0.08, h: 0.2 },
  tiers: [
    { base: 0.14, w: 0.66, h: 0.5, snow: { left: { x: -0.45, y: 0.6 }, right: { x: 0.75, y: 0.75 } } },
    { base: 0.46, w: 0.48, h: 0.54, snow: { left: { x: -0.4, y: 0.6 }, right: { x: 0.72, y: 0.72 } } },
  ],
};
