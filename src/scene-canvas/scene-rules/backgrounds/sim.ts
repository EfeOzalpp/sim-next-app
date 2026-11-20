// src/scene-canvas/scene-rules/backgrounds/sim.ts

import type { BackgroundSpec } from "./types";
import type { BgShapeSpec } from "../../bg-shapes";

const skyShapes = (dark: boolean): readonly BgShapeSpec[] => [
  {
    kind: "flatCloud",
    color: dark ? "rgb(86, 82, 118)" : "rgb(226, 226, 236)",
    points: [{ xK: -0.02, k: 0 }, { xK: -0.02, k: 1.1 }, { xK: 1.02, k: 1.1 }, { xK: 1.02, k: 0 }],
  },
];

// light scene
export const SIM_BACKGROUND: BackgroundSpec = {
  rowLight: false,
  base: "rgb(206, 208, 220)",
  overlay: {
    kind: "linear",
    from: { xK: 0.5, yK: 0.0 },
    to: { xK: 0.5, yK: 1.0 },
    stops: [
      // sky: overcast, cloud underside overhead lightening to cloud body, faint glow at the horizon
      { rgba: "rgb(206, 208, 220)" },
      { rgba: "rgb(218, 218, 228)" },
      { rgba: "rgb(230, 228, 234)" },
      { rgba: "rgb(238, 234, 238)" },
      { k: "visualHorizon", rgba: "rgb(244, 238, 240)" },
      // ground: water, reflecting the sky far away and showing its own deeper color up close; snow shapes sit on top
      { k: "visualHorizon", rgba: "rgb(205, 215, 232)" },
      { k: 1, rgba: "rgb(140, 180, 215)" }
    ] as const,
  },
  shapes: [
    ...skyShapes(false),
  ],
} as const;

// dark scene
export const SIM_BACKGROUND_DARK: BackgroundSpec = {
  rowLight: false,
  base: "rgb(44, 40, 66)",
  overlay: {
    kind: "linear",
    from: { xK: 0.5, yK: 0.0 },
    to: { xK: 0.5, yK: 1.0 },
    stops: [
      // sky: overcast, cloud underside overhead lightening to cloud body, faint glow at the horizon
      { rgba: "rgb(44, 40, 66)" },
      { rgba: "rgb(62, 61, 81)" },
      { k: "visualHorizon", rgba: "rgb(140, 106, 122)", blendToNext: false },
      // ground: night water, reflecting the sky far away and darker up close; snow shapes sit on top
      { k: "visualHorizon", rgba: "rgb(84, 88, 128)", blendFromPrevious: false },
      { k: 1, rgba: "rgb(40, 60, 104)" }
    ] as const,
  },
  shapes: [
    ...skyShapes(true),
  ],
  stars: {
    count: [60, 90],
    topBandK: 0.5,
    minR: 0.9,
    maxR: 1.6,
    alpha: [[0.15, 0.35], [0.15, 0.35]],
    flickerHz: [0, 0],
  },
} as const;
