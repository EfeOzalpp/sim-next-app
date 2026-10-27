import type { GridFootprint, PixelRect } from "../../shared/geometry";

// Payload item consumed by the runtime renderer.
// Keep this stable: it is part of the engine API.
export interface EngineFieldItem {
  id: string;
  x: number;
  y: number;
  shape: string;
  footprint?: GridFootprint;
  pixelFootprint?: PixelRect;
  // Shape-specific data carried from composition to the draw call.
  payload?: unknown;
  // Same-depth tie-breaker: lower draws first (ground layers sit under objects on their ridge row).
  sortBias?: number;
}
