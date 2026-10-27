// src/scene-canvas/multi-canvas-setup/hostDefs.ts

import { SCENE_RULESETS } from "../scene-rules/registry";
import type { SceneRuleSet } from "../scene-rules/profile";
import type { SceneLookupKey } from "../scene-rules/lookup";
import type { DprMode } from "../runtime/platform/viewport";

export type CanvasBounds =
  | { kind: "viewport" }
  | { kind: "parent" }
  | { kind: "parent-layout" }
  | { kind: "fixed"; w: number; h: number };

interface HostDefBase {
  mount: string;
  zIndex: number;
  dprMode: DprMode;
  fpsCap?: number;
  initialFieldDelayMs?: number;
  initialComposeDelayMs?: number;
  canvasDimensions?: CanvasBounds;
  pauseWhenOffscreen?: boolean;
  stopOnOpen?: readonly string[];
  pointerHit?: boolean;
  scene?: {
    lookupKey: SceneLookupKey;
    ruleset: SceneRuleSet;
  };
}

type HostDefs<T extends Record<string, HostDefBase>> = {
  [K in keyof T]: Omit<T[K], "stopOnOpen"> & {
    stopOnOpen?: readonly (keyof T & string)[];
  };
};

const defineHosts = <T extends Record<string, HostDefBase>>(t: T & HostDefs<T>) => t;

export const HOST_DEFS = defineHosts({
  sim: {
    mount: "#sim-canvas-root",
    zIndex: 0,
    dprMode: "cap2",
    fpsCap: 30,
    initialFieldDelayMs: 50,
    canvasDimensions: { kind: "parent" },
    pauseWhenOffscreen: true,
    pointerHit: false,
    scene: { lookupKey: "sim", ruleset: SCENE_RULESETS.sim },
  },
} as const);

export type HostId = keyof typeof HOST_DEFS;

type HostDef = Omit<HostDefBase, "stopOnOpen"> & {
  stopOnOpen?: readonly HostId[];
};

export function getHostDef(id: HostId): HostDef {
  return HOST_DEFS[id];
}
