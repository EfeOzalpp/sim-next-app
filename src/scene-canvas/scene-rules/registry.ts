// src/scene-canvas/scene-rules/registry.ts

import { defineRuleSet } from "../validation/index";
import type { SceneState } from "./lookup";
import type { SceneProfileContext } from "./profile";
import { resolveProfile } from "./resolver";

// host definitions pick one of these rule sets for their canvas.
export const SCENE_RULESETS = {
  sim: defineRuleSet("sim", (state: SceneState, context: SceneProfileContext) =>
    resolveProfile(state, context)
  ),
} as const;
