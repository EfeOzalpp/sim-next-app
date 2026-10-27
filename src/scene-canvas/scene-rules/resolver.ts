// src/scene-canvas/scene-rules/resolver.ts

import type { SceneLookupKey, SceneState } from "./lookup";
import type { SceneProfile, SceneProfileContext } from "./profile";

import { CANVAS_PADDING } from "./canvas-padding/index";
import { SHAPE_PLACEMENTS } from "./placement-rules/index";
import { BACKGROUNDS, BACKGROUNDS_DARK } from "./backgrounds";
import { AMBIENT_PARTICLES, AMBIENT_PARTICLES_DARK } from "./ambient-particles";
import { FOG, FOG_DARK } from "./fog";
import { FOLIAGE, FOLIAGE_DARK } from "./foliage";
import { DEFAULT_RENDER_CACHE_POLICY } from "../runtime/render/cache-policy";
import type { DeviceCountScale } from "../shared/responsiveness";

// quota multiplier for smaller device landscape modes for continued visual fidelity at small desktops and horizontal mobile.
const LANDSCAPE_COUNT_SCALE: Record<SceneLookupKey, DeviceCountScale> = {
  sim: {},
};

export function resolveProfile(
  state: SceneState,
  context: SceneProfileContext
): SceneProfile {
  const key = state.lookupKey;
  const dark = context.darkMode;
  return {
    padding: CANVAS_PADDING[key],
    placements: SHAPE_PLACEMENTS[key],
    background: dark ? BACKGROUNDS_DARK[key] : BACKGROUNDS[key],
    ambientParticles: dark ? AMBIENT_PARTICLES_DARK[key] : AMBIENT_PARTICLES[key],
    fog: dark ? FOG_DARK[key] : FOG[key],
    foliage: dark ? FOLIAGE_DARK[key] : FOLIAGE[key],
    renderCache: DEFAULT_RENDER_CACHE_POLICY,
    landscapeCountScale: LANDSCAPE_COUNT_SCALE[key],
  };
}
