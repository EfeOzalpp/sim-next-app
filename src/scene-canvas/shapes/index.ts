// src/scene-canvas/shapes/index.ts

import { drawSun } from './sun';
import { drawTree } from './tree';
import type { ShapeRenderPass } from "../modifiers/index";

export { drawSun };
export { drawTree };

// Shape-level render metadata stays with the public shape surface.
// Runtime reads this to know which optional passes each shape implements.
export const SHAPE_RENDER_PASSES: Record<string, readonly ShapeRenderPass[]> = {
  tree: ["depthMask"],
};

type EnvironmentLightShape = readonly ["lightShape", `#${string}`, `#${string}`?];

// Environment light metadata lets runtime-level effects, such as fog gradients,
// follow the authored light object without shape-specific branches. Use a
// highlight-oriented color here; the fog pass applies its own low opacity.
export const ENVIRONMENT_LIGHT_SHAPE: Partial<Record<string, EnvironmentLightShape>> = {
  sun: ["lightShape", "#ffffff", "#3f5676"],
} as const;
