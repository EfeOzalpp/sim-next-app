// src/scene-canvas/ground-shapes/far-forest/jitter.ts

import { seeded01 } from "../../modifiers/index";
import type { FarTreeTier, FarTreeTierPoint, FarTreeVariant } from "./variants";

// Plus/minus ranges. Tier sizes are relative to the authored value; the rest are in tier units.
const JITTER = {
  h: 0.15,
  w: 0.12,
  apexX: 0.18,
  snowLeftX: 0.14,
  snowLeftY: 0.1,
  snowRight: 0.085,
};

// One tree's own copy of a variant's tiers, varied from the seed. A tier that grows or shrinks
// moves every tier above it by the same amount, so stacked tiers stay joined.
export function jitterTiers(variant: FarTreeVariant, seed: number, tree: number): FarTreeTier[] {
  const rand = (tier: number, key: string) => seeded01(seed, `${tree}|t${tier}|${key}`) * 2 - 1;
  let lift = 0;

  return variant.tiers.map((tier, t) => {
    const h = tier.h * (1 + rand(t, "h") * JITTER.h);
    const out: FarTreeTier = {
      base: tier.base + lift,
      w: tier.w * (1 + rand(t, "w") * JITTER.w),
      h,
      apexX: (tier.apexX ?? 0) + rand(t, "apex") * JITTER.apexX,
      snow: tier.snow && {
        left: insideLeft({
          x: tier.snow.left.x + rand(t, "slx") * JITTER.snowLeftX,
          y: tier.snow.left.y + rand(t, "sly") * JITTER.snowLeftY,
        }),
        right: onRightEdge(tier.snow.right.y + rand(t, "sr") * JITTER.snowRight),
      },
    };
    lift += h - tier.h;
    return out;
  });
}

function insideLeft(pt: FarTreeTierPoint): FarTreeTierPoint {
  const y = Math.min(0.95, Math.max(0.1, pt.y));
  return { x: Math.max(-y, Math.min(0, pt.x)), y };
}

function onRightEdge(t: number): FarTreeTierPoint {
  const y = Math.min(0.95, Math.max(0.1, t));
  return { x: y, y };
}
