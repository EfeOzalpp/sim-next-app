// src/scene-canvas/ground-shapes/tree/skeleton-variants.ts

import type { LoneTreeVariant } from "./skeleton";
import { STRAIGHT } from "./variants/straight";
import { STRAIGHT_2 } from "./variants/straight-2";

export const LONE_TREE_VARIANTS = {
  straight: STRAIGHT,
  "straight-2": STRAIGHT_2,
} satisfies Record<string, LoneTreeVariant>;

export type LoneTreeVariantName = keyof typeof LONE_TREE_VARIANTS;
