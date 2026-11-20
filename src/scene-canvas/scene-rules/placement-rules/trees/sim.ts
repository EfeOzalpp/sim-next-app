// src/scene-canvas/scene-rules/placement-rules/trees/sim.ts

import type { LoneTreeSpec } from "../../../ground-shapes/tree/types";

export const LONE_TREE_LEFT: LoneTreeSpec = {
  id: "lone-tree-left",
  at: { x: 0.15, y: 8 },
  size: 1.5,
  colors: { body: { r: 96, g: 112, b: 142 }, trunk: { r: 74, g: 66, b: 74 }, front: { r: 116, g: 97, b: 90 }, snow: { r: 236, g: 242, b: 252 }, snowGround: { r: 212, g: 222, b: 238 }, occlusion: { r: 117, g: 141, b: 197 } },
  darkColors: { body: { r: 52, g: 60, b: 94 }, trunk: { r: 40, g: 38, b: 54 }, front: { r: 64, g: 55, b: 64 }, snow: { r: 150, g: 164, b: 212 }, snowGround: { r: 124, g: 136, b: 185 }, occlusion: { r: 0, g: 0, b: 52 } },
};

export const LONE_TREE_RIGHT: LoneTreeSpec = {
  id: "lone-tree-right",
  at: { x: 0.095, y: 8.2 },
  size: 0.9,
  colors: { body: { r: 96, g: 112, b: 142 }, trunk: { r: 74, g: 66, b: 74 }, front: { r: 116, g: 97, b: 90 }, snow: { r: 236, g: 242, b: 252 }, snowGround: { r: 212, g: 222, b: 238 }, occlusion: { r: 117, g: 141, b: 197 } },
  darkColors: { body: { r: 52, g: 62, b: 96 }, trunk: { r: 44, g: 40, b: 58 }, front: { r: 56, g: 48, b: 64 }, snow: { r: 150, g: 164, b: 212 }, snowGround: { r: 137, g: 152, b: 198 }, occlusion: { r: 0, g: 0, b: 52 } },
};
