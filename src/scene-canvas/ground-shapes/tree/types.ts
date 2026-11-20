// src/scene-canvas/ground-shapes/tree/types.ts

import type { RGB } from "../../modifiers/index";
import type { LoneTreeVariantName } from "./skeleton-variants";

export interface LoneTreeColors {
  body: RGB;
  trunk: RGB;
  // Branches reaching toward the viewer.
  front: RGB;
  // Side branches per side; each falls back to `trunk`.
  leftBranch?: RGB;
  rightBranch?: RGB;
  // Snow caps on the leaf clusters; omit for no snow.
  snow?: RGB;
  // The ground snow color where the trunk meets it; trunk snow blends from this up into `snow`. Falls back to `snow`.
  snowGround?: RGB;
  // Ambient occlusion around the trunk's foot; omit for none. Matches the ground layers' shadow color.
  occlusion?: RGB;
  // Shadow color for the light-driven shading of the tree's snow; falls back to `occlusion`.
  snowShadow?: RGB;
}

// Whole-tree sway around the base. `amp` in radians, `hz` in cycles per second.
export interface LoneTreeSway {
  amp: number;
  hz: number;
}

// Authored in placement rules, same units as ground shapes: x is a canvas fraction, y is rows below the horizon.
export interface LoneTreeSpec {
  id: string;
  at: { x: number; y: number };
  // Tree height as a fraction of canvas height.
  size: number;
  // Growth settings from skeleton-variants; defaults to "straight".
  variant?: LoneTreeVariantName;
  colors: LoneTreeColors;
  // Night colors; falls back to `colors`.
  darkColors?: LoneTreeColors;
  sway?: LoneTreeSway;
  seed?: number;
  // Depth row in rows below the horizon; defaults to the base row.
  sortY?: number;
  // Tie-breaker among items on the same depth row, same scale as ground layer `order`.
  order?: number;
}

// Resolved against the grid: x in pixels, row as an absolute grid row.
export interface LoneTreePayload {
  id: string;
  at: { x: number; row: number };
  size: number;
  variant: LoneTreeVariantName;
  colors: LoneTreeColors;
  darkColors: LoneTreeColors;
  sway?: LoneTreeSway;
  seed: number;
}
