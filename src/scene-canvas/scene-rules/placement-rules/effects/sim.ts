import type { GroundLayerSpec, GroundRippleZoneSpec, GroundOpacityCycle } from '../../../ground-shapes/types';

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
  forest: {
    line: {
      from: { x: -0.15, y: -5.7},
      to: { x: 0.45, y: -5.8 },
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
  forest: [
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

export const FAR_FOREST_RIGHT: GroundLayerSpec = {
  id: "far-forest-right",
  sortY: 0,
  order: -3.5,
  path: [
    { x: 0.64, y: -10 },
    { x: 1.15, y: -10 },
    { x: 1.15, y: 2 },
    { x: 0.64, y: 2 },
  ],
  forest: {
    line: {
      from: { x: 0.65, y: -6.25 },
      to: { x: 1.15, y: -6.5 },
      stops: [{ k: 0, h: 0 }, { k: 0.55, h: 0.45 }, { k: 0.85, h: 0.2 }, { k: 1, h: 0.15 }],
    },
    count: 42,
    size: 0.03,
    seed: 11,
    depth: 10,
  },
};

export const FAR_FOREST_RIGHT_2: GroundLayerSpec = {
  id: "far-forest-right-2",
  sortY: 0,
  order: -3.05,
  path: [
    { x: 0.64, y: -10 },
    { x: 1.15, y: -10 },
    { x: 1.15, y: 2 },
    { x: 0.64, y: 2 },
  ],
  forest: {
    line: {
      from: { x: 0.67, y: -6.05 },
      to: { x: 1.15, y: -6.1 },
      stops: [{ k: 0, h: 0 }, { k: 0.5, h: 0.32 }, { k: 0.85, h: 0.2 }, { k: 1, h: 0.15 }],
    },
    count: 28,
    size: 0.038,
    seed: 12,
    depth: 9.5,
  },
};

export const MID_FOREST_LEFT: GroundLayerSpec = {
  id: "mid-forest-left",
  sortY: 0,
  order: 0,
  path: [
    { x: -0.15, y: -8 },
    { x: 0.4, y: -8 },
    { x: 0.4, y: 2 },
    { x: -0.15, y: 2 },
  ],
  forest: [
      {
      line: {
        from: { x: 0.1, y: -4.4 },
        to: { x: 0.4, y: -4.6 },
        stops: [{ k: 0, h: 0.1 }, { k: 0.4, h: 0.3 }, { k: 1, h: 0.6 }],
      },
      count: 5,
      seed: 3,
      depth: 6.5,
      trees: "mid",
      snowColor: { r: 220, g: 228, b: 241 },
      darkSnowColor: { r: 132, g: 143, b: 187 },
      size: 0.11,
    },
    {
      line: {
        from: { x: -0.15, y: -3.6 },
        to: { x: 0.3, y: -4 },
        stops: [{ k: 0, h: 0.1 }, { k: 0.4, h: 0.3 }, { k: 1, h: 1 }],
      },
      count: 4,
      seed: 7,
      depth: 6,
      trees: "mid",
      snowColor: { r: 222, g: 230, b: 242 },
      darkSnowColor: { r: 134, g: 145, b: 189 },
      size: 0.14,
    },
    {
      line: {
        from: { x: -0.15, y: -2 },
        to: { x: 0.36, y: -1.8 },
        stops: [{ k: 0, h: 0.2 }, { k: 0.5, h: 1 }, { k: 0.5, h: 1.4 }],
      },
      count: 4,
      seed: 2,
      depth: 5,
      trees: "mid",
      snowColor: { r: 224, g: 232, b: 244 },
      darkSnowColor: { r: 137, g: 147, b: 191 },
      size: 0.22,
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

// Outline the whole ripple area here, like a ground shape. Remove debugFill when done.
export const WATER_RIPPLE_ZONE: GroundRippleZoneSpec = {
  id: "main-water",
  path: [
    { x: 0.538, y: 0 },
    { x: 0.598, y: 0, line: false },
    { x: 0.605, y: 3.6 },
    { x: 0.565, y: 5.3 },
    { x: 0.5225, y: 6.7 },
    { x: 0.5375, y: 8.05 },
    { x: 0.6, y: 9.15 },
    { x: 0.665, y: 10 },
    { x: 0.4, y: 10, line: false },
    { x: 0.41, y: 7.55 },
    { x: 0.45, y: 6.275 },
    { x: 0.51, y: 5.375 },
    { x: 0.545, y: 4.05 },
    { x: 0.538, y: 0.3 },
  ], 
  lines: 4,
  period: 32,
  splashSec: 1,
  topAlpha: 0.24,
  lengthPeriod: 48,
  width: 0.18,
  alpha: 0.55,
  seed: 4,
  debugFill: { color: { r: 80, g: 210, b: 190 }, alpha: 0 },
};

// Both explicitly authored side shapes share one slow event clock.
export const WATER_SIDE_OPACITY: GroundOpacityCycle = {
  waitSec: [45, 60],
  durationSec: [30, 40],
  fadeInSec: 8,
  fadeOutSec: 10,
  alpha: 1,
  seed: 17,
};

export const WATER_SIDE_LEFT: GroundLayerSpec = {
  id: "water-side-left",
  sortY: 0,
  order: -8,
  path: [
    { x: 0.57, y: 10 },
    { x: 0.39, y: 6, curve: { x: 0.35, y: 8.5 }, smooth: true },
    { x: 0.44, y: 5, curve: { x: 0.45, y: 5.9 }, smooth: true },
    { x: 0.5, y: 4.2, curve: { x: 0.52, y: 4.6 } },
    { x: 0.56, y: 3, curve: { x: 0.53, y: 4.1 } },
    { x: 0.53, y: 1.5, curve: { x: 0.57, y: 2.2 } },
    { x: 0.53, y: 0 },
    { x: -0.15, y: 0 }, // outer edge stays behind the terrain
    { x: -0.15, y: 10 },
  ],
  cutout: WATER_RIPPLE_ZONE.path,
  fill: { topColor: { r: 112, g: 126, b: 178 }, color: { r: 172, g: 183, b: 224 }, shadow: { r: 0, g: 0, b: 55 }, shadowStrength: 0 },
  darkFill: { topColor: { r: 112, g: 126, b: 178 }, color: { r: 172, g: 183, b: 224 }, shadow: { r: 0, g: 0, b: 55 }, shadowStrength: 0 },
  shade: false,
  blur: 0.08,
  opacityCycle: WATER_SIDE_OPACITY,
  castShadow: { reach: 0.006, strength: 0.035 },
  occlusion: { reach: 0.004, strength: 0.025, skew: 0.5, below: false },
};

export const WATER_SIDE_RIGHT: GroundLayerSpec = {
  id: "water-side-right",
  sortY: 0,
  order: -8,
  path: [
    { x: 0.61, y: 0 },
    { x: 0.62, y: 1.5, curve: { x: 0.61, y: 0.75 } },
    { x: 0.66, y: 3, curve: { x: 0.64, y: 2.25 } },
    { x: 0.55, y: 5, curve: { x: 0.54, y: 4.1 } },
    { x: 0.55, y: 6, curve: { x: 0.525, y: 5.8 } },
    { x: 0.57, y: 7.5, curve: { x: 0.53, y: 6.6 } },
    { x: 0.73, y: 10, curve: { x: 0.63, y: 8.8 } },
    { x: 1.15, y: 10 }, // outer edge stays behind the terrain
    { x: 1.15, y: 0 },
  ],
  cutout: WATER_RIPPLE_ZONE.path,
  fill: { topColor: { r: 112, g: 126, b: 178 }, color: { r: 172, g: 183, b: 224 }, shadow: { r: 0, g: 0, b: 55 }, shadowStrength: 0 },
  darkFill: { topColor: { r: 112, g: 126, b: 178 }, color: { r: 172, g: 183, b: 224 }, shadow: { r: 0, g: 0, b: 55 }, shadowStrength: 0 },
  shade: false,
  blur: 0.08,
  opacityCycle: WATER_SIDE_OPACITY,
  castShadow: { reach: 0.006, strength: 0.035 },
  occlusion: { reach: 0.004, strength: 0.025, skew: 0.5, below: false },
};

export const WATER_RIPPLES: GroundLayerSpec = {
  // Drawn before every snow layer, so the banks cover any ripple that strays onto them.
  id: "water-ripples",
  sortY: 0,
  order: -10,
  path: [],
  rippleZones: [WATER_RIPPLE_ZONE],
};

export const WATER_PUFFS: GroundLayerSpec = {
  id: "water-puffs",
  sortY: 0,
  // Above the far hills; the closer foreground layers can still cover the foam.
  order: 0.1,
  path: [],
  puffs: [
    // Small spray around the middle left-bank bend; follows its wave's arrival.
    {
      zone: { id: "main-water", side: "left", along: [0.4, 0.46] },
      count: 7,
      size: [0.1, 0.25],
      motion: { curve: { x: 0.45, y: -0.55 }, to: { x: 0.65, y: 0.12 }, jitter: 0.12 },
      seed: 1,
    },
    // Closer left-bank bend: a slightly fuller splash into the channel.
    {
      zone: { id: "main-water", side: "left", along: [0.66, 0.72] },
      count: 9,
      size: [0.15, 0.34],
      motion: { curve: { x: 0.55, y: -0.6 }, to: { x: 0.8, y: 0.16 }, jitter: 0.15 },
      seed: 8,
    },
    // Opposite bank uses its own edge wave's timing and sweeps leftward.
    {
      zone: { id: "main-water", side: "right", along: [0.48, 0.54] },
      count: 7,
      size: [0.12, 0.28],
      motion: { curve: { x: -0.5, y: -0.55 }, to: { x: -0.7, y: 0.12 }, jitter: 0.12 },
      seed: 14,
    },
  ],
};
