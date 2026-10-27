import type { SceneLookupKey } from "../lookup";
import type { AmbientParticlesSceneSpec } from "./types";

export type {
  AmbientParticleLayerSpec,
  AmbientParticlesSceneSpec,
  SnowFallSpec,
} from "./types";

type AmbientParticlesByMode = Record<SceneLookupKey, AmbientParticlesSceneSpec | null>;

// Snowfall: far and near dots, plus a few crystals up close, which are the only flakes that stick to the lens.
const simSnow = (color: string, farAlpha: number, nearAlpha: number): AmbientParticlesSceneSpec => ({
  layers: [],
  snow: [
    {
      count: 140,
      fallSec: [9, 15],
      fallK: [0.5, 1.05],
      sizePx: [0.5, 1.1],
      grow: 1.8,
      wind: 30,
      sway: 25,
      groups: 5,
      gustSec: 11,
      intensity: { min: 0.35, periodSec: 28 },
      color,
      alpha: farAlpha,
      seed: 31,
    },
    {
      count: 40,
      fallSec: [5, 8],
      fallK: [0.7, 1.1],
      sizePx: [1.2, 2.2],
      grow: 2.4,
      wind: 50,
      sway: 45,
      groups: 3,
      gustSec: 8,
      intensity: { min: 0.25, periodSec: 22 },
      sides: 0.3,
      color,
      alpha: nearAlpha,
      seed: 37,
    },
    {
      // Crystals right in front of the viewer; about half land on the lens.
      shape: "crystal",
      count: 22,
      fallSec: [6, 9],
      fallK: [0.5, 1.0],
      sizePx: [5, 8],
      grow: 1.7,
      big: { chance: 0.25, scale: 1.8 },
      wind: 40,
      sway: 50,
      groups: 2,
      gustSec: 8,
      intensity: { min: 0.2, periodSec: 22 },
      sides: 0.4,
      hit: { chance: 0.5, size: 2.3, holdSec: [3, 7], slideShare: 0.4, slidePx: 14 },
      color,
      alpha: nearAlpha,
      seed: 41,
    },
  ],
});

const SIM_AMBIENT_PARTICLES: AmbientParticlesSceneSpec = simSnow("rgb(255, 255, 255)", 0.85, 0.95);

const SIM_DARK_AMBIENT_PARTICLES: AmbientParticlesSceneSpec = simSnow("rgb(222, 230, 250)", 0.7, 0.85);

export const AMBIENT_PARTICLES: AmbientParticlesByMode = {
  sim: SIM_AMBIENT_PARTICLES,
} as const;

export const AMBIENT_PARTICLES_DARK: AmbientParticlesByMode = {
  sim: SIM_DARK_AMBIENT_PARTICLES,
} as const;
