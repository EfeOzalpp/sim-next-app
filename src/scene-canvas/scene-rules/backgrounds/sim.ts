// src/scene-canvas/scene-rules/backgrounds/sim.ts

import type { BackgroundSpec } from "./types";

// One overcast cloud layer across the whole sky, shared by both modes. Slightly translucent so the moon
// still glows through.
const skyShapes = (cloud: string, cloudAlpha: number) => [
  {
    kind: "flatCloud" as const,
    color: cloud,
    alpha: cloudAlpha,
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
    ...skyShapes("rgb(226, 226, 236)", 0.8),
    // Snow haze brings distant ridges close to the overcast sky; nearer ones retain more blue.
    { kind: "mountains", round: true, color: "rgb(228, 228, 237)", heightK: 0.7, peaks: 2, seed: 6, fromXK: -0.05, toXK: 1.05, haze: { color: "rgb(232, 231, 240)", amount: 0.9 } },
    { kind: "mountains", round: true, color: "rgb(221, 225, 237)", heightK: 0.5, peaks: 3, seed: 23, fromXK: -0.05, toXK: 1.05, haze: { color: "rgb(232, 231, 240)", amount: 0.8 } },
    { kind: "mountains", round: false, color: "rgb(211, 220, 236)", heightK: 0.3, peaks: 2, seed: 37, fromXK: -0.05, toXK: 1.05, haze: { color: "rgb(232, 231, 240)", amount: 0.65 } },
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
      { rgba: "rgb(62, 54, 82)" },
      { rgba: "rgb(88, 70, 98)" },
      { rgba: "rgb(116, 88, 110)" },
      { k: "visualHorizon", rgba: "rgb(140, 106, 122)", blendToNext: false },
      // ground: night water, reflecting the sky far away and darker up close; snow shapes sit on top
      { k: "visualHorizon", rgba: "rgb(84, 88, 128)", blendFromPrevious: false },
      { k: 1, rgba: "rgb(40, 60, 104)" }
    ] as const,
  },
  shapes: [
    ...skyShapes("rgb(86, 82, 118)", 0.85),
    // Muted violet silhouettes recede into the cloud cover instead of glowing blue through it.
    { kind: "mountains", round: false, color: "rgb(91, 89, 122)", baseK: 0.25, heightK: 0.35, peaks: 2, seed: 36, fromXK: -0.05, toXK: 1.05, haze: { color: "rgb(97, 101, 139)", amount: 0.9 } },
    { kind: "mountains", round: true, color: "rgb(94, 96, 130)", heightK: 0.6, peaks: 3, seed: 12, fromXK: -0.05, toXK: 1.05, haze: { color: "rgb(97, 101, 139)", amount: 0.8 } },
    { kind: "mountains", round: true, color: "rgb(101, 108, 147)", heightK: 0.3, peaks: 2, seed: 24, fromXK: -0.05, toXK: 1.05, haze: { color: "rgb(97, 101, 139)", amount: 0.65 } },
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
