import type { FarTreeVariant } from "../variants";

// base/w/h are fractions of tree height; snow anchors use tier coordinates.
export const MID_4: FarTreeVariant = {
  id: "mid-4",
  scale: 1.3,
  trunk: { w: 0.06, h: 0.16 },
  tiers: [
    { base: 0.1, w: 0.62, h: 0.32, snow: { left: { x: -0.45, y: 0.6 }, right: { x: 0.75, y: 0.75 } } },
    { base: 0.3, w: 0.52, h: 0.3, snow: { left: { x: -0.4, y: 0.6 }, right: { x: 0.72, y: 0.72 } } },
    { base: 0.5, w: 0.42, h: 0.28, snow: { left: { x: -0.4, y: 0.6 }, right: { x: 0.72, y: 0.72 } } },
    { base: 0.68, w: 0.3, h: 0.32, snow: { left: { x: -0.35, y: 0.6 }, right: { x: 0.7, y: 0.7 } } },
  ],
};
