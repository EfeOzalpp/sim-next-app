import type { FarTreeVariant } from "../variants";

// base/w/h are fractions of tree height; snow anchors use tier coordinates.
export const MID_3_SLIM: FarTreeVariant = {
  id: "mid-3-slim",
  scale: 0.95,
  trunk: { w: 0.06, h: 0.2 },
  tiers: [
    { base: 0.14, w: 0.5, h: 0.38, snow: { left: { x: -0.35, y: 0.55 }, right: { x: 0.7, y: 0.7 } } },
    { base: 0.4, w: 0.42, h: 0.36, snow: { left: { x: -0.45, y: 0.65 }, right: { x: 0.75, y: 0.75 } } },
    { base: 0.64, w: 0.3, h: 0.36, snow: { left: { x: -0.3, y: 0.55 }, right: { x: 0.7, y: 0.7 } } },
  ],
};
