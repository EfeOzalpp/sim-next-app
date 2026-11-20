// src/scene-canvas/bg-shapes/index.ts

import { drawClouds, type CloudsSpec } from "./clouds";
import { drawFlatCloud, type FlatCloudSpec } from "./flat-cloud";
import { drawMountains, type MountainsSpec } from "./mountains";
import { drawTrail, type TrailSpec } from "./trail";
import type { BgShapeFrame } from "./types";
import type { GroundOpacityCycle } from "../ground-shapes/types";

export type { BgShapeFrame } from "./types";
export type { CloudsSpec } from "./clouds";
export type { FlatCloudSpec } from "./flat-cloud";
export type { MountainsSpec } from "./mountains";
export type { TrailSpec } from "./trail";

// Add new background shape specs to this union and a case below.
export type BgShapeSpec = (MountainsSpec | CloudsSpec | TrailSpec | FlatCloudSpec) & {
  // Animate cached composition only, using the same clock as timed water shapes.
  opacityCycle?: GroundOpacityCycle;
};

export function drawBgShape(frame: BgShapeFrame, spec: BgShapeSpec) {
  switch (spec.kind) {
    case "mountains":
      drawMountains(frame, spec);
      return;
    case "clouds":
      drawClouds(frame, spec);
      return;
    case "trail":
      drawTrail(frame, spec);
      return;
    case "flatCloud":
      drawFlatCloud(frame, spec);
      return;
  }
}
