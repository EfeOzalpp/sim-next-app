import type { FarTreeVariant } from "../variants";
import { MID_2 } from "./mid-2";
import { MID_3 } from "./mid-3";
import { MID_3_SLIM } from "./mid-3-slim";
import { MID_4 } from "./mid-4";
import { MID_SMALL } from "./mid-small";
import { MID_3_SMALL } from "./mid-3-small";

// Preserve this order: seeded variant selection depends on it.
export const MID_TREE_VARIANTS: readonly FarTreeVariant[] = [
  MID_2,
  MID_3,
  MID_3_SLIM,
  MID_4,
  MID_SMALL,
  MID_3_SMALL,
];
