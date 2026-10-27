import type { SpotlightSlide } from "../types";

// Runtime order of the slide presets; hosts step through these with spotlightIndex.
export const SPOTLIGHT_SLIDES = [] as const satisfies readonly SpotlightSlide[];

export type { SpotlightSlide } from "../types";
