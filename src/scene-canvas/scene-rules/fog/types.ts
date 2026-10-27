export interface FogColor {
  r: number;
  g: number;
  b: number;
}

export interface FogGradientStop {
  k: number;
  color: FogColor;
}

export interface FogLightGradientSpec {
  edgeColor?: FogColor;
  leftEdgeColor?: FogColor;
  rightEdgeColor?: FogColor;
  innerRadiusK?: number;
}

export interface FogModeSpec {
  color?: FogColor;
  layerAlpha?: number;
  skyGradient?: FogLightGradientSpec | readonly FogGradientStop[] | null;
  groundGradient?: FogLightGradientSpec | readonly FogGradientStop[] | null;
}

export interface FogSceneSpec {
  // "banded" stacks one translucent slice per grid row (stepped look).
  // "smooth" paints the same accumulated opacity as a continuous gradient.
  style?: "banded" | "smooth";
  lightRadiusK?: number;
  sky?: FogModeSpec | null;
  // null turns ground fog off, e.g. when ground layers handle depth themselves.
  ground?: FogModeSpec | null;
}
