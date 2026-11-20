import type { SceneLookupKey } from "../lookup";
import type { FogLightGradientSpec, FogSceneSpec } from "./types";

export type {
  FogColor,
  FogGradientStop,
  FogLightGradientSpec,
  FogModeSpec,
  FogSceneSpec,
} from "./types";

function darkLightGradient(args: {
  leftEdgeColor: FogLightGradientSpec["leftEdgeColor"];
  rightEdgeColor: FogLightGradientSpec["rightEdgeColor"];
}): FogLightGradientSpec {
  return {
    leftEdgeColor: args.leftEdgeColor,
    rightEdgeColor: args.rightEdgeColor,
    innerRadiusK: 0.13,
  };
}

export const DEFAULT_FOG: FogSceneSpec = {
  style: "smooth",
  ground: null,
} as const;

export const DEFAULT_DARK_FOG: FogSceneSpec = {
  style: "smooth",
  lightRadiusK: 0.13,
  sky: {
    color: { r: 33, g: 32, b: 40 },
    skyGradient: darkLightGradient({
      leftEdgeColor: { r: 55, g: 58, b: 72 },
      rightEdgeColor: { r: 14, g: 10, b: 32 },
    }),
  },
  ground: null,
} as const;

const FOG_OFF: FogSceneSpec = {
  sky: { layerAlpha: 0 },
  ground: null,
} as const;

export const FOG: Record<SceneLookupKey, FogSceneSpec | null> = {
  sim: FOG_OFF, // DEFAULT_FOG
} as const;

export const FOG_DARK: Record<SceneLookupKey, FogSceneSpec | null> = {
  sim: FOG_OFF, // DEFAULT_DARK_FOG
} as const;
