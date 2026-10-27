// src/scene-canvas/scene-rules/canvas-padding/index.ts

import type { SceneLookupKey } from '../lookup';
import type { CanvasPaddingPolicy } from './types';

export type { CanvasPaddingPolicy, CanvasPaddingSpec } from './types';
export { uniformRows } from "./helpers";
export { resolvePaddingPolicyVariants, resolvePaddingSpec } from "./resolve";

import { SIM_PADDING } from './sim';

export const CANVAS_PADDING: Record<SceneLookupKey, CanvasPaddingPolicy> = {
  sim: SIM_PADDING,
};
