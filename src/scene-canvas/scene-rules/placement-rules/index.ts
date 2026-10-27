// src/scene-canvas/scene-rules/placement-rules/index.ts

import type { SceneLookupKey } from "../lookup";
import type { ScenePlacementRules } from "./types";

export type {
  ScenePlacementRules,
  PlacementZone,
  ProceduralZoneBand,
  PointPlacement,
  DeviceCount,
} from "./types";
export {
  ONE_PER_DEVICE,
  centerShape,
  forShapes,
  interpolatePct,
  pointPlacement,
  stableItemId,
} from "./helpers";

import { SIM_PLACEMENTS } from "./sim";

export const SHAPE_PLACEMENTS: Record<SceneLookupKey, ScenePlacementRules> = {
  sim: SIM_PLACEMENTS,
};
