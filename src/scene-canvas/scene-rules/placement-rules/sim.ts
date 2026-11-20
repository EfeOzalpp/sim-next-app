import type { QuotaAnchor, ScenePlacementRules } from './types';
import {
  BACKGROUND_VERY_FAR,
  BACK_FAR_LEFT_SHORE,
  BACK_FAR_LEFT,
  BACK_FAR_LEFT_MID,
  LEFT_HILL_2,
  LEFT_HILL_SECOND,
  BACK_FAR_LEFT_SHORE_PATCH,
  BACK_FAR_LEFT_HILL,
  WATERFALL,
  BACK_FAR_RIGHT,
  BACK_FAR_RIGHT_SHORE,
  BACK_FAR_RIGHT_SHORE_PATH,
  BACK_FAR_RIGHT_PATCH,
  BACK_FAR_RIGHT_BANK,
  BACK_FAR_RIGHT_PATCH_2,
  BACK_MID_LEFT,
  BACK_MID_LEFT_PATCH,
  LEFT_HILL_FAR,
  LEFT_HILL_CLOSE,
  RIGHT_HILL_CLOSE,
  RIGHT_HILL_FAR,
} from './ground-shapes/sim';
import {
  BLOWING_SNOW,
  FAR_FOREST_HAZE,
  WATER_RIPPLES,
} from './effects/sim';
import { LONE_TREE_LEFT, LONE_TREE_RIGHT } from './trees/sim';

const FLAT_QUOTA: QuotaAnchor[] = [
  { t: 0, pct: 50 },
  { t: 1, pct: 50 },
];

export const SIM_PLACEMENTS: ScenePlacementRules = {
  // x: canvas fraction. y: ground rows below the horizon (0 = horizon).
  // Keep assembly order explicit; sortY/order control depth within the renderer.
  groundLayers: [
    WATER_RIPPLES,
    // FAR_FOREST_HAZE,
    BACKGROUND_VERY_FAR,
    BACK_FAR_LEFT_SHORE,
    BACK_FAR_LEFT,
    // BACK_FAR_LEFT_MID,
    LEFT_HILL_2,
    LEFT_HILL_SECOND,
    BACK_FAR_LEFT_SHORE_PATCH,
    BACK_FAR_LEFT_HILL,
    WATERFALL,
    BACK_FAR_RIGHT,
    BACK_FAR_RIGHT_SHORE,
    // BACK_FAR_RIGHT_SHORE_PATH,
    BACK_FAR_RIGHT_PATCH,
    BACK_FAR_RIGHT_BANK,
    BACK_FAR_RIGHT_PATCH_2,
    BACK_MID_LEFT,
    BACK_MID_LEFT_PATCH,
    LEFT_HILL_FAR,
    LEFT_HILL_CLOSE,
    RIGHT_HILL_CLOSE,
    RIGHT_HILL_FAR,
    BLOWING_SNOW,
  ].map(layer => layer.drops?.length ? { ...layer, dropsPass: { sortY: 0, order: -9 } } : layer),

  loneTrees: [
    // LONE_TREE_LEFT,
    LONE_TREE_RIGHT,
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
