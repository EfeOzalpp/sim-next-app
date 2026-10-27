import type { GroundLayerSpec } from '../../../ground-shapes/types';

export const FAR_FOREST_HAZE: GroundLayerSpec = {
  id: "far-forest-haze",
  sortY: 0,
  order: -2.85,
  path: [],
  haze: [{
    center: { x: 0.2, y: -6.6 },
    width: 0.9,
    height: 0.36,
    color: { r: 232, g: 234, b: 243 },
    darkColor: { r: 102, g: 105, b: 143 },
    alpha: 1,
    periodSec: 85,
    seed: 4,
  }],
};

export const FAR_FOREST_LEFT: GroundLayerSpec = {
  id: "far-forest-left",
  sortY: 0,
  order: -3.5,
  path: [
    { x: 0.0, y: -10 },
    { x: 0.5, y: 2 },
    { x: 0.5, y: 2 },
    { x: 0.0, y: 10 },
  ],
  farForest: {
    line: {
      from: { x: -0.15, y: -5.7},
      to: { x: 0.45, y: -5.4 },
      stops: [{ k: 0, h: 0.3 }, { k: 0.6, h: 0.9 }, { k: 1, h: 0.2 }],
    },
    count: 60,
    size: 0.03,
    seed: 1,
    depth: 10,
  },
};

export const FAR_FOREST_LEFT_2: GroundLayerSpec = {
  id: "far-forest-left-2",
  sortY: 0,
  order: -3.05,
  path: [
    { x: 0.0, y: -10 },
    { x: 0.5, y: 2 },
    { x: 0.5, y: 2 },
    { x: 0.0, y: 10 },
  ],
  farForest: [
    {
      line: {
        from: { x: -0.05, y: -6.5 },
        to: { x: 0.3, y: -5.8 },
        stops: [{ k: 0, h: 0 }, { k: 0.6, h: 0.4 }, { k: 1, h: 0 }],
      },
      count: 16,
      seed: 2,
      size: 0.04,
      depth: 9.5,
    },
    {
      line: {
        from: { x: -0.05, y: -5.6 },
        to: { x: 0.4, y: -5.4 },
        stops: [{ k: 0, h: 1.15 }, { k: 0.6, h: 0.2 }, { k: 1, h: 0 }],
      },
      count: 20,
      seed: 2,
      size: 0.05,
      depth: 8.5,
    },
    {
      line: {
        from: { x: -0.03, y: -5.2 },
        to: { x: 0.34, y: -5 },
        stops: [{ k: 0.35, h: 0.18 }, { k: 0.75, h: -0.08 }],
      },
      count: 18,
      seed: 7,
      size: 0.063,
      depth: 8,
    },
    {
      line: {
        from: { x: -0.2, y: -4.5 },
        to: { x: 0.3, y: -4.8 },
        stops: [{ k: 0.3, h: 0 }, { k: 0.65, h: 0.34 }, { k: 1, h: 0.5 }],
      },
      count: 12,
      seed: 13,
      size: 0.067,
      depth: 7,
    },
  ],
};

export const MID_FOREST_LEFT: GroundLayerSpec = {
  id: "mid-forest-left",
  sortY: 0,
  order: -2,
  path: [
    { x: -0.15, y: -8 },
    { x: 0.4, y: -8 },
    { x: 0.4, y: 2 },
    { x: -0.15, y: 2 },
  ],
  farForest: [
      {
      line: {
        from: { x: -0.02, y: -4.4 },
        to: { x: 0.4, y: -4.6 },
        stops: [{ k: 0, h: 0.1 }, { k: 0.4, h: 0.3 }, { k: 1, h: 0.6 }],
      },
      count: 7,
      seed: 4,
      depth: 6,
      trees: "mid",
      size: 0.085,
    },
    {
      line: {
        from: { x: 0.1, y: -3.6 },
        to: { x: 0.35, y: -4 },
        stops: [{ k: 0, h: 0.1 }, { k: 0.4, h: 0.3 }, { k: 1, h: 1 }],
      },
      count: 4,
      seed: 7,
      depth: 5.5,
      trees: "mid",
      size: 0.13,
    },
    {
      line: {
        from: { x: -0.15, y: -2 },
        to: { x: 0.3, y: -2.2 },
        stops: [{ k: 0, h: 0.2 }, { k: 0.5, h: 0.6 }, { k: 0.5, h: 1.4 }],
      },
      count: 5,
      seed: 2,
      depth: 4,
      trees: "mid",
      size: 0.18,
    },
  ],
};

export const BLOWING_SNOW: GroundLayerSpec = {
  // Snow blown off the right slab's ridge, sweeping down toward the viewer; drawn in front of every layer.
  id: "blowing-snow",
  sortY: 14,
  order: 10,
  path: [],
  blowingSnow: [
    { from: { x: 0.94, y: 1.2}, to: { x: 0.7, y: 7 }, curve: { x: 0.98, y: 4 }, count: 32, size: [0.3, 6], alpha: 1, bursts: { every: [6, 32], duration: [1, 8] }, curveJitter: 1, spread: [0.012, 0.13],
      fromColor: { r: 200, g: 212, b: 236 }, darkFromColor: { r: 148, g: 168, b: 207 },
      hazeColor: { r: 210, g: 222, b: 244 }, darkHazeColor: { r: 128, g: 138, b: 187 },
      stick: { chance: 0.4, holdSec: [2, 12] }, seed: 4 },
  ],
};

// Inactive water effect retained for authoring reference.
/* {
  // Drawn before every snow layer, so the banks cover any ripple that strays onto them.
  id: "water-ripples",
  sortY: 0,
  order: -10,
  path: [],
  ripples: [
    { path: [{x: 0.45, y: 5}, {x: 0.5, y: 4}], side: "left", reach: 0.6, lines: 1, seed: 4},
    // along the right bank, moving out into the channel
    { path: [{ x: 0.6, y: 4.5 }, { x: 0.62, y: 9, curve: {x: 0.39, y: 4 }  }], side: "right", reach: 1, lines: 1, seed: 4 },
    { path: [{ x: 0.7, y: 5 }, { x: 0.71, y: 9, curve: {x: 0.37, y: 3 } }], side: "right", reach: 1, lines: 2, seed: 2 },
  ],
  puffs: [
    // foam at the channel mouth, along the left shore
    { path: [{ x: 0.536, y: 0.8 }, { x: 0.53, y: 3 }], count: 10, size: [0.2, 0.45], seed: 1 },
  ],
}, */
