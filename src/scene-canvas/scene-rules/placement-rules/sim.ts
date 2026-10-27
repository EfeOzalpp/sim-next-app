import type { QuotaAnchor, ScenePlacementRules } from './types';
import {
  BACK_FAR_LEFT_SHORE,
  BACK_FAR_LEFT,
  BACK_VERY_FAR_LEFT,
  BACK_VERY_FAR_LEFT_2,
  BACK_FAR_RIGHT,
  BACK_FAR_RIGHT_SHORE,
  BACK_FAR_RIGHT_PATCH,
  BACK_FAR_RIGHT_PATCH_2,
  BACK_MID_LEFT,
  BACK_MID_LEFT_PATCH,
  LEFT_HILL_FAR,
  LEFT_HILL_CLOSE,
  RIGHT_HILL_CLOSE,
  RIGHT_HILL_FAR,
} from './ground-shapes/sim';
import {
  FAR_FOREST_HAZE,
  FAR_FOREST_LEFT,
  FAR_FOREST_LEFT_2,
  MID_FOREST_LEFT,
  BLOWING_SNOW,
} from './effects/sim';

const FLAT_QUOTA: QuotaAnchor[] = [
  { t: 0, pct: 50 },
  { t: 1, pct: 50 },
];

export const SIM_PLACEMENTS: ScenePlacementRules = {
  // x: canvas fraction. y: ground rows below the horizon (0 = horizon).
  // Keep assembly order explicit; sortY/order control depth within the renderer.
  groundLayers: [
    FAR_FOREST_HAZE,
    FAR_FOREST_LEFT,
    FAR_FOREST_LEFT_2,
    MID_FOREST_LEFT,
    BACK_FAR_LEFT_SHORE,
    BACK_FAR_LEFT,
    BACK_VERY_FAR_LEFT,
    BACK_VERY_FAR_LEFT_2,
    BACK_FAR_RIGHT,
    BACK_FAR_RIGHT_SHORE,
    BACK_FAR_RIGHT_PATCH,
    BACK_FAR_RIGHT_PATCH_2,
    BACK_MID_LEFT,
    BACK_MID_LEFT_PATCH,
    LEFT_HILL_FAR,
    LEFT_HILL_CLOSE,
    // RIGHT_MID_BACK temporarily disabled.
    RIGHT_HILL_CLOSE,
    RIGHT_HILL_FAR,
    BLOWING_SNOW,
  ],

  preset: {
    kind: "zone-communities",
    zones: [
      {
        id: "sky-sun",
        band: "sky",
        center: { x: 0.7, y: 0.2 },
        radius: { tiles: 2, xDistort: 1.8, yDistort: 0.8 },
        shapes: {
          sun: { count: { mobile: 1, tablet: 1, laptop: 1 }, quota: FLAT_QUOTA },
        },
      },
    ],
  },
};
