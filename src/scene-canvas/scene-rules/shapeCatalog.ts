// src/scene-canvas/scene-rules/shapeCatalog.ts

// shape names are the drawable assets the canvas engine can place.
export const SHAPES = [
  'sun',
  'tree',
  'groundLayer',
  'loneTree',
] as const;

export type ShapeName = (typeof SHAPES)[number];

// Shapes that ignore forbidden cells and reserve on their own occupancy layer, so they can overlap the ground field.
export const FREE_LAYER_SHAPES: ReadonlySet<string> = new Set<ShapeName>([]);

// Shapes drawn behind the background shapes (clouds, mountains), right after the stars.
export const SKY_LAYER_SHAPES: ReadonlySet<string> = new Set<ShapeName>(["sun"]);
