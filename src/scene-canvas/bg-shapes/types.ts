// src/scene-canvas/bg-shapes/types.ts

// Background shapes are painted into the cached background layer, so they get
// plain canvas coordinates plus the runtime horizon instead of grid footprints.
export interface BgShapeFrame {
  ctx: CanvasRenderingContext2D;
  w: number;
  h: number;
  horizonY: number;
}
