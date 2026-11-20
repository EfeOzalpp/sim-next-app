// src/scene-canvas/scene-rules/shapeFootprints.ts

import type { ShapeName } from "./shapeCatalog";

// Footprint size is how many grid cells a shape reserves.
export interface Size {
  w: number;
  h: number;
}

// Authored source of truth for shape footprint sizes.
export const SHAPE_FOOTPRINTS = {
  sun: { w: 2, h: 2 },
  tree: { w: 1, h: 3 },
  groundLayer: { w: 1, h: 1 },
  loneTree: { w: 1, h: 1 },
} satisfies Record<ShapeName, Size>;

export function footprintForShape(shape: ShapeName): Size {
  return SHAPE_FOOTPRINTS[shape];
}
