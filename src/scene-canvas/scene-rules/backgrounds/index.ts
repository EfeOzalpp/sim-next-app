// src/scene-canvas/scene-rules/backgrounds/index.ts

// unlike backgrounds/types.ts this is what outside files import from.
export type {
  RgbaStop,
  BackgroundStopK,
  BackgroundAnchorContext,
  RadialGradientSpec,
  LinearGradientSpec,
  BackgroundSpec,
} from "./types";

import type { SceneLookupKey } from "../lookup";
import type { BackgroundSpec } from "./types";
import { SIM_BACKGROUND, SIM_BACKGROUND_DARK } from "./sim";

// Full-scene lookup used by runtime when no host-specific background is passed.
export const BACKGROUNDS: Record<SceneLookupKey, BackgroundSpec> = {
  sim: SIM_BACKGROUND,
};

// Dark variant of the full-scene lookup.
export const BACKGROUNDS_DARK: Record<SceneLookupKey, BackgroundSpec> = {
  sim: SIM_BACKGROUND_DARK,
};
