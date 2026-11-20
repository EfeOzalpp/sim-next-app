import type { GroundLayerSpec } from '../../../ground-shapes/types';

// Two continuous background tiers, each extending beyond both viewport edges.
export const BACKGROUND_VERY_FAR_2: GroundLayerSpec = {
  id: "background-very-far-2",
  sortY: 0,
  order: -3.2,
  plump: 0.2,
  path: [
    { x: -0.15, y: -6.6 },
    { x: 0.14, y: -6.8 },
    { x: 0.18, y: -6.9, round: 1 },
    { x: 0.26, y: -6.6 },
    { x: 0.5, y: -5.9 },
    { x: 0.64, y: -6.25 },
    { x: 0.85, y: -6.9 },
    { x: 0.94, y: -7.15, round: 1 },
    { x: 0.99, y: -7 },
    { x: 1.15, y: -6.8 },
    { x: 1.15, y: -3 },
    { x: -0.15, y: -3 },
  ],
  fill: { color: { r: 212, g: 222, b: 238 }, shadow: { r: 117, g: 141, b: 197 }, shadowStrength: 0.3 },
  darkFill: { color: { r: 94, g: 101, b: 144 }, shadow: { r: 10, g: 0, b: 48 }, shadowStrength: 0.1 },
  shadows: [
    { path: [{ x: 0.3, y: -3 }, { x: -0.15, y: -5 }],
      profile: [{ k: 0, height: 14, blur: 1 }, { k: 1, height: 14, blur: 0.2 }], strength: 0.05 },
    { path: [{ x: 0.83, y: -3 }, { x: 1.15, y: -5 }],
      profile: [{ k: 0, height: 14, blur: 1 }, { k: 1, height: 14, blur: 0.2 }], strength: 0.05 },
  ],
};

export const BACKGROUND_VERY_FAR: GroundLayerSpec = {
  id: "background-very-far",
  sortY: 0,
  order: -3.1,
  plump: 0.2,
  path: [
    { x: -0.15, y: 0 },
    { x: -0.15, y: -7.6 },
    { x: 1.15, y: -7 },
    { x: 1.15, y: 0 },
  ],
  fill: { color: { r: 214, g: 224, b: 239 }, shadow: { r: 117, g: 141, b: 197 }, shadowStrength: 0.3 },
  darkFill: { color: { r: 104, g: 114, b: 164 }, shadow: { r: 10, g: 0, b: 48 }, shadowStrength: 0.1 },
  shadows: [
    { path: [{ x: 0.3, y: -3 }, { x: -0.15, y: -5 }],
      profile: [{ k: 0, height: 14, blur: 1 }, { k: 1, height: 14, blur: 0.2 }], strength: 0.05 },
    { path: [{ x: 0.83, y: -3 }, { x: 1.15, y: -5 }],
      profile: [{ k: 0, height: 14, blur: 1 }, { k: 1, height: 14, blur: 0.2 }], strength: 0.05 },
  ],
};

// Fills the gap between the far left and far right; both cover its sides.
export const WATERFALL: GroundLayerSpec = {
  id: "waterfall",
  sortY: 0,
  order: -3.05,
  plump: 0,
  shade: false,
  path: [
    { x: 0.5, y: -6.2 },
    { x: 0.536, y: -6.2 }, // far left tip
    { x: 0.572, y: -6.21 }, // far right tip
    { x: 0.6, y: -6.21 },
    { x: 0.6, y: 0 },
    { x: 0.5, y: 0 },
  ],
  fill: { color: { r: 215, g: 226, b: 244 }, shadow: { r: 117, g: 141, b: 197 }, shadowStrength: 0 },
  darkFill: { color: { r: 94, g: 99, b: 143 }, shadow: { r: 0, g: 0, b: 55 }, shadowStrength: 0 },
};

// left side
export const BACK_FAR_LEFT_MID: GroundLayerSpec = {
  id: "back-far-left-mid",
  sortY: 0,
  order: -3.1,
  plump: 0.1,
  path: [
    { x: -1, y: 0 },
    { x: 0, y: -8.2 },
    { x: 0.6, y: -7.4 },
    { x: 0.65, y: -7.6, round: 1 },
    { x: 0.7, y: -6 },
    { x: 0.7, y: 0 },
  ],
  fill: { color: { r: 219, g: 228, b: 242 }, shadow: { r: 117, g: 141, b: 197 }, shadowStrength: 0.3 },
  darkFill: { color: { r: 109, g: 120, b: 168 }, topColor: { r: 99, g: 110, b: 159 }, shadow: { r: 0, g: 0, b: 52 }, shadowStrength: 0.2 },
  shadows: [
    { path: [{ x: 0.4, y: -6.5 }, { x: -1, y: -6 }],
      profile: [{ k: 0, height: 14, blur: 0 }, { k: 1, height: 14, blur: 0 }], strength: 0 },
  ],
};

export const LEFT_HILL_2: GroundLayerSpec = {
  id: "left-hill-2",
  sortY: 0,
  order: -3.05,
  plump: 0.1,
  path: [
    { x: -0.15, y: -8 },
    // { x: 0.15, y: -8.2 },
    { x: 0.22, y: -8, curve: { x: 0.18, y: -8.5 }},
    { x: 0.78, y: -6, curve: { x: 0.4, y: -7 }},
    { x: 0.78, y: 0 },
    { x: -0.15, y: 0 },
  ],
  fill: { color: { r: 222, g: 230, b: 244 }, shadow: { r: 117, g: 141, b: 197 }, shadowStrength: 0.3 },
  darkFill: { color: { r: 124, g: 138, b: 184 }, topColor: { r: 114, g: 125, b: 172 }, shadow: { r: 0, g: 0, b: 52 }, shadowStrength: 0.2 },
};

export const LEFT_HILL_SECOND: GroundLayerSpec = {
  id: "left-hill-second",
  sortY: 0,
  order: -2.9,
  plump: 0.1,
  path: [
    { x: -0.15, y: 0 },
    { x: -0.15, y: -7.8 },
    { x: 0.225, y: -7.6, curve: { x: 0.24, y: -8.6 }},
    { x: 0.227, y: -7.2 },
    { x: 0.23, y: -6.85 },
    { x: 0.22, y: 0 },
  ],
  shadows: [
    { path: [{ x: 0.26, y: -7 }, { x: 0.1, y: -6, curve: { x: 0.08, y: -6 } }],
      profile: [{ k: 0, height: 10, blur: 0.2 }, { k: 0.4, height: 16, blur: 0.2 }, { k: 0.6, height: 14, blur: 0.2 }, { k: 1, height: 18, blur: 0.2 }], strength: 0.07 },

    { path: [{ x: 0.22, y: -10 }, { x: 0.13, y: -4 }], within: 0, grow: false,
      profile: [{ k: 0, height: 16, blur: 1 }, { k: 0.9, height: 16, blur: 1 }], strength: 0.05 },
  ],
  fill: { color: { r: 222, g: 230, b: 244 }, shadow: { r: 117, g: 141, b: 197 }, shadowStrength: 0.3 },
  darkFill: { color: { r: 124, g: 135, b: 182 }, topColor: { r: 114, g: 125, b: 172 }, shadow: { r: 0, g: 0, b: 52 }, shadowStrength: 0.2 },
};

export const BACK_FAR_LEFT: GroundLayerSpec = {
  id: "back-far-left",
  fade: { from: { x: 0.36, y: -4 }, to: { x: 0.32, y: -4 }, strength: 1 },
  sortY: 0,
  order: -3,
  plump: 0.05,
  path: [
    { x: -0.3, y: -8 },
    { x: 0.1, y: -6.5 },
    { x: 0.2, y: -7 },
    { x: 0.42, y: -6.4 },
    { x: 0.536, y: -6.2 },
    { x: 0.539, y: -5.4, round: 0.2 },
    { x: 0.54, y: -4.2 },
    { x: 0.537, y: 0 },
    { x: -0.3, y: 0 },
  ],
  fill: { color: { r: 212, g: 222, b: 238 }, shadow: { r: 117, g: 141, b: 197 }, shadowStrength: 0.3 },
  darkFill: { color: { r: 124, g: 136, b: 184 }, shadow: { r: 0, g: 0, b: 48 }, shadowStrength: 0.1 },
  shadows: [
    { path: [{ x: 0.6, y: -5.4 }, { x: -0.4, y: -5 }],
      profile: [{ k: 0, height: 14, blur: 3}, { k: 1, height: 14, blur: 3 }], strength: 0.08 },

    { path: [{ x: 0.5, y: 4 }, { x: 0.5, y: -8 }], within: 0, grow: false, 
      profile: [{ k: 0, height: 20, blur: 4 }, { k: 1, height: 16, blur: 4 }], strength: 0 },
  ],
};

export const BACK_FAR_LEFT_SHORE_PATCH: GroundLayerSpec = {
  id: "back-far-left-shore-patch",
  sortY: 0,
  order: -2.875,
  plump: 0,
  path: [
    { x: -0.15, y: -5 },
    { x: 0.18, y: -6.2 },
    { x: 0.2, y: -6.4 },
    { x: 0.23, y: -6.85, curve: { x: 0.21, y: -7 }},
    { x: 0.35, y: -6.55 },
    { x: 0.35, y: 0 },
    { x: -0.15, y: 0 },
  ],
  fill: { color: { r: 226, g: 234, b: 246 }, topColor: { r: 212, g: 221, b: 238 }, topDepth: 15, shadow: { r: 117, g: 141, b: 197 }, shadowStrength: 0.3 },
  darkFill: { color: { r: 148, g: 165, b: 218 }, topColor: { r: 119, g: 129, b: 177 }, topDepth: 15, shadow: { r: 0, g: 0, b: 55 }, shadowStrength: 0.3 },
  drops: [
    {
      path: [
        { x: 0.346, y: 2.4 },
        { x: -0.054, y: 2.4 },
      ],
      profile: [{ k: 0, reach: 0.06 }, { k: 0.5, reach: 0.06 }, { k: 1, reach: 0.04 }],
      strength: 0.22,
      blur: 0.005,
    },
  ],
};

export const BACK_FAR_LEFT_HILL: GroundLayerSpec = {
  id: "back-far-left-hill",
  sortY: 0,
  order: -2.85,
  plump: 0.05,
  path: [
    { x: -0.15, y: 0 },
    { x: -0.15, y: -9.2 },
    { x: 0.13, y: -8.2 },
    { x: 0.15, y: -7.8, curve: { x: 0.165, y: -8.1 }},
    { x: 0.14, y: -6.7 },
    { x: 0.152, y: -6, round: 0.4 },
    { x: 0.146, y: -5.2, round: 0.6 },
    { x: 0.15, y: 0 },
  ],
  fill: { color: { r: 222, g: 230, b: 244 }, shadow: { r: 117, g: 141, b: 197 }, shadowStrength: 0.3 },
  darkFill: { color: { r: 124, g: 135, b: 182 }, shadow: { r: 0, g: 0, b: 52 }, shadowStrength: 0.2 },
  shadows: [
    { path: [{ x: 0.2, y: -6.15 }, { x: -0.2, y: -7, curve: { x: 0, y: -6 }}],
      profile: [{ k: 0, height: 25, blur: 0.2 }, { k: 0.3, height: 18, blur: 0.2 }, { k: 0.4, height: 28, blur: 0.2 }, { k: 1, height: 16, blur: 0.2 }], strength: 0.13 },
    
    { path: [{ x: 0.09, y: -8.5 }, { x: 0.04, y: -6.4, curve: { x: -0.05, y: -5 }}], within: 0, grow: false,
    profile: [{ k: 0, height: 9, blur: 2 }, { k: 1, height: 16, blur: 4 }], strength: 0.12 },

    { path: [{ x: 0.2, y: -6 }, { x: 0.1, y: -3 }], within: 0, grow: false,
    profile: [{ k: 0, height: 10, blur: 0.6 }, { k: 1, height: 12, blur: 1 }], strength: 0.02 },
    
    { path: [{ x: 0.17, y: -8.5 }, { x: 0, y: 2, curve: { x: 0.008, y: -2 } }], within: 0, grow: false,
    profile: [{ k: 0, height: 8, blur: 1 }, { k: 1, height: 14, blur: 4 }], strength: 0.08 },
  ],
};

export const BACK_FAR_LEFT_SHORE: GroundLayerSpec = {
  id: "back-far-left-shore",
  // fade: { to: { x: 0, y: -6 }, from: { x: 0, y: -5 }, angle: -8 },
  sortY: 0,
  order: -2.8,
  plump: { top: 0, bottom: 0.25 }, 
  path: [
    { x: -0.15, y: -4.5 }, 
    { x: 0.05, y: -5.2, round: 0.2 },
    { x: 0.1, y: -5 },
    { x: 0.23, y: -6.85, curve: { x: 0.17, y: -5 }},
    { x: 0.35, y: -6.55 },
    { x: 0.52, y: -4.2, curve: { x: 0.46, y: -4.6 }},
    { x: 0.55, y: -3.6, curve: { x: 0.558, y: -3.92 }},
    { x: 0.545, y: 2.4, curve: { x: 0.54, y: 0 }},
    { x: 0.4, y: 4 },
    { x: -0.015, y: 3 },
  ],
  fill: { color: { r: 226, g: 234, b: 246 }, topColor: { r: 212, g: 221, b: 238 }, shadow: { r: 117, g: 141, b: 197 }, shadowStrength: 0.3 },
  darkFill: { color: { r: 144, g: 155, b: 200 }, topColor: { r: 119, g: 130, b: 178 }, shadow: { r: 0, g: 0, b: 55 }, shadowStrength: 0.3 },
  shadows: [
    { path: [{ x: 0.57, y: -2 }, { x: 0, y: 3, curve: { x: 0.6, y: 1 } }],
      profile: [{ k: 0, height: 8, blur: 0.2 }, { k: 0.5, height: 3, blur: 0.2 }, { k: 1, height: 8, blur: 2 }], strength: 0.1 },
    ],
  drops: [
    {
      path: [
        { x: 0.545, y: 2.4 },
        { x: -0.015, y: 2.4 },
      ],
      profile: [{ k: 0, reach: 0.06 }, { k: 0.5, reach: 0.06 }, { k: 1, reach: 0.04 }],
      strength: 0.22,
      blur: 0.005,
    },
  ],
};

export const BACK_MID_LEFT: GroundLayerSpec = {
  id: "back-mid-left",
  fade: { side: "top", width: 0.35, angle: 0 },
  sortY: 0,
  order: -2,
  plump: { top: 0.05, bottom: 0.3 },
  path: [
    { x: -0.15, y: 2 },
    { x: -0.15, y: -5 },
    { x: 0.4, y: -5 },
    { x: 0.52, y: -4.2, curve: { x: 0.46, y: -4.6 }},
    { x: 0.55, y: -3.6, curve: { x: 0.558, y: -3.92 }},
    { x: 0.5, y: 0.4, curve: {x: 0.35, y: 1}},
    { x: 0.526, y: 2.4, curve: {x: 0.535, y: 0.8 }},
    { x: 0.529, y: 3.4, curve: { x: 0.524, y: 3 }},
    { x: 0.48, y: 4, curve: { x: 0.54, y: 3.8 }},
    { x: 0.45, y: 4.1, curve: { x: 0.4, y: 4.2 }},
    { x: 0, y: 2 },
  ],
  fill: { color: { r: 222, g: 230, b: 243 }, shadow: { r: 122, g: 147, b: 204 }, shadowStrength: 0.3 },
  darkFill: { color: { r: 142, g: 154, b: 198 }, topColor: { r: 139, g: 149, b: 194 }, shadow: { r: 1, g: 0, b: 64 }, shadowStrength: 0.2 },
  drops: [
    {
      path: [
        { x: 0.34, y: 4 },
        { x: 0.48, y: 4 },
        { x: 0.531, y: 3.5 },
      ],
      profile: [{ k: 0, reach: 0.06 }, { k: 0.5, reach: 0.06 }, { k: 1, reach: 0.04 }],
      strength: 0.3,
      blur: 0.005,
    },
  ],
  shadows: [
    { path: [{ x: 0.54, y: 3 }, { x: 0.45, y: 4, curve: { x: 0.5, y: 4 }}], 
      profile: [{ k: 0, height: 6, blur: 0.4 }, { k: 1, height: 0, blur: 0.2 }], strength: { start: 0.2, end: 0.1 }},
    { path: [{ x: 0.12, y: 3 }, { x: -0.15, y: 3.6, curve: {x: 0, y: 4 } } ], 
      profile: [{ k: 0, height: 0, blur: 0.2 }, { k: 0.6, height: 3, blur: 0.2 }, { k: 1, height: 2, blur: 0.2 }], strength: 0.2 },
    { path: [{ x: 0.38, y: -1.3 }, { x: 0.25, y: 1.3 } ], 
      profile: [{ k: 0, height: 0, blur: 0.8 }, { k: 1, height: 3, blur: 0.3 }], strength: 0.15 },
    ],
};

export const BACK_MID_LEFT_PATCH: GroundLayerSpec = {
  id: "back-mid-left-patch",
  sortY: 0,
  order: -1.9,
  plump: 0.1,
  fade: [{ from: { x: 0.16, y: 2.7 }, to: { x: 0.16, y: 0 }, angle: -2 },
  { from: { x: 0.37, y: 2.8 }, to: { x: 0.37, y: 0 }, angle: 9 },
  { side: "left", width: 0.2 }],
    path: [
    { x: 0.2, y: 5 },
    { x: 0.2, y: -2 },
    { x: 0.4, y: -2.4 },
    { x: 0.45, y: 1.25 },
    { x: 0.47, y: 1 },
    { x: 0.49, y: 2.2 },
    { x: 0.48, y: 3.7, curve: {x: 0.53, y: 2.5} },
    { x: 0.46, y: 4.05 },
    { x: 0.44, y: 4.6, curve: { x: 0.5, y: 4.7 }},
    { x: 0.3, y: 5, curve: { x: 0.3, y: 4.4 }},
  ],
  fill: { color: { r: 222, g: 230, b: 243 }, shadow: { r: 122, g: 147, b: 204 }, shadowStrength: 0.3 },
  darkFill: { color: { r: 139, g: 149, b: 197 }, topColor: { r: 130, g: 145, b: 188 }, shadow: { r: 1, g: 0, b: 64 }, shadowStrength: 0.1 },
  drops: [
    {
      path: [
        { x: 0.42, y: 3.6 },
        { x: 0.476, y: 4.5, curve: { x: 0.42, y: 3.6 } },
        { x: 0.3, y: 4.2, curve: { x: 0.4, y: 4.6 } },
      ],
      profile: [{ k: 0, reach: 0.04 }, { k: 0.6, reach: 0.1 }, { k: 1, reach: 0.15 }],
      strength: 0.18,
      blur: 0.004,
    },
  ],
};

export const LEFT_HILL_FAR: GroundLayerSpec = {
  id: "left-hill-far",
  fade: [  
  { from: { x: 0.16, y: -2 }, to: { x: 0.16, y: -6 } },
  { from: { x: 0.45, y: 3 }, to: { x: 0.45, y: -4 }, angle: 12 },
  { from: { x: 0.5, y: 4 }, to: { x: 0.5, y: 2 }, angle: 12 },
   // { from: { x: 0, y: 2 }, to: { x: 0, y: -3 }, angle: -3 },
  ],
  plump: { top: 0.3, bottom: 0.4 },
  path: [
    { x: -0.14, y: 14 },
    { x: -0.14, y: -6 },
    { x: 0.4, y: -6 },
    { x: 0.4, y: -1 },
    { x: 0.3, y: 2.2, curve: { x: 0.17, y: -1.6 } },
    { x: 0.415, y: 2.7, curve: { x: 0.35, y: 3 } },
    { x: 0.43, y: 3.5, curve: { x: 0.43, y: 2.7 }},
    { x: 0.426, y: 3.7, curve: { x: 0.43, y: 3.6 }},
    { x: 0.429, y: 5, curve: { x: 0.42, y: 4.5 }},
    { x: 0.4245, y: 5.15, curve: { x: 0.428, y: 5.1 }},
    { x: 0.4, y: 5.5, curve: { x: 0.44, y: 5.4 }},
    { x: 0.31, y: 5.5, curve: { x: 0.32, y: 6 }},
    { x: 0.32, y: 7, curve: { x: 0.44, y: 5.6 } },
    { x: 0.3, y: 7.2, round: 0.8 },
    { x: -0.14, y: 7.4, round: 1 },
  ],
  drops: [
    {
      path: [
        { x: 0.429, y: 5 },
        { x: 0.3, y: 5.4, curve: { x: 0.36, y: 5.6 } },
        { x: 0.377, y: 6 }, 
      ],
      profile: [{ k: 0, reach: 0.07 }, { k: 0.5, reach: 0.18 }, { k: 1, reach: 0.1 }],
      strength: 0.6,
      blur: 0.004,
    },
  ],
  shadows: [
    { path: [{ x: 0.47, y: 4.55 }, { x: 0.22, y: 9, curve: { x: 0.1, y: 4 } }], 
      profile: [{ k: 0, height: 12, blur: 0.3 }, { k: 0.2, height: 4, blur: 0.3 }, { k: 0.44, height: 12, blur: 0.3}, { k: 0.6, height: 8, blur: 0.3 },  { k: 1, height: 7, blur: 0.3 } ], strength: { start: 0.1, end: 0.45 } },
    { path: [{ x: 0.34, y: 3 }, { x: 0.34, y: 6 }], within: 0, grow: false, 
      profile: [{ k: 0, height: 20, blur: 0.1 }, { k: 1, height: 16, blur: 3 }], strength: 0.15 },
    ],
  fill: { color: { r: 230, g: 236, b: 247 }, topColor: { r: 222, g: 230, b: 243 }, shadow: { r: 125, g: 152, b: 208 } },
  darkFill: { color: { r: 146, g: 158, b: 204 }, topColor: { r: 139, g: 149, b: 197 }, shadow: { r: 1, g: 0, b: 64 }, shadowStrength: 0.5 },
};

export const LEFT_HILL_CLOSE: GroundLayerSpec = {
  id: "left-hill-close",
  order: 1,
  plump: 1,
  fade: { side: "top", width: 0.3, angle: 0 },
  blur: 1.5,
  path: [
    { x: -0.14, y: 14 },
    { x: -0.14, y: 1 }, 
    { x: 0.36, y: 1, round: 0.8 }, 
    { x: 0.3, y: 3.2, round: 0.4 }, 
    { x: 0.2, y: 5.4, round: 0.8 },
    { x: 0.42, y: 6.6, round: 0.7 },
    { x: 0.48, y: 8, round: 0.8 },
    { x: 0.62, y: 10 },     
  ],
  // Wind-shaped ripples: long shallow creases, tapering at both ends, larger toward the viewer.
  shadows: [
    // { path: [{ x: 0, y: 7.65 }, { x: 0.38, y: 9.0, curve: { x: 0.4, y: 6 } }],
    //  profile: [{ k: 0, height: 0, blur: 1 }, { k: 0.35, height: 2.4, blur: 0.2 }, { k: 1, height: 0.25, blur: 2 }], strength: 0.15 },
    // { path: [{ x: 0, y: 8.65 }, { x: 0.2, y: 10.0, curve: { x: 0.3, y: 8 } }],
    //  profile: [{ k: 0, height: 0, blur: 1 }, { k: 0.35, height: 2.4, blur: 0.2 }, { k: 1, height: 0.25, blur: 2 }], strength: 0.25 },
    ],
  // Match the far hill's surface across this layer's top fade, keeping the cooler foreground base.
  fill: { color: { r: 230, g: 236, b: 247 }, topColor: { r: 222, g: 230, b: 243 }, shadow: { r: 125, g: 152, b: 208 } },
  darkFill: { color: { r: 160, g: 177, b: 218 }, topColor: { r: 146, g: 156, b: 206 }, shadow: { r: 3, g: 2, b: 78 }, shadowStrength: 0.2  },
};


// right side
export const BACK_FAR_RIGHT: GroundLayerSpec = {
  id: "back-far-right",
  sortY: 0,
  order: -3,
  plump: 0.05,
  path: [
    { x: 1.155, y: 0 },
    { x: 1.05, y: -6.5},
    { x: 0.8, y: -6 },
    { x: 0.61, y: -6.22 },
    { x: 0.572, y: -6.21 },  // tip
    { x: 0.58, y: -5, round: 0.4 },  // cliff
    { x: 0.583, y: -4 },
    { x: 0.585, y: 0 }, // base
    { x: 0.619, y: 1.5, curve: { x: 0.62, y: 0.8 }},
  ],
  drops: [
    {
      path: [
        { x: 0.585, y: 0 },
        { x: 1.15, y: 0 },
      ],
      profile: [{ k: 0, reach: 0.06 }, { k: 0.5, reach: 0.06 }, { k: 1, reach: 0.04 }],
      strength: 0.1,
      blur: 0.005,
    },
  ],
  fill: { color: { r: 212, g: 222, b: 238 }, shadow: { r: 117, g: 141, b: 197 }, shadowStrength: 0.3 },
  darkFill: { color: { r: 124, g: 136, b: 184 }, shadow: { r: 0, g: 0, b: 48 }, shadowStrength: 0.2 },
  shadows: [
    { path: [{ x: 0.565, y: -5 }, { x: 1.155, y: -2.8 }],
      profile: [{ k: 0, height: 20, blur: 0.2 }, { k: 1, height: 20, blur: 0.2 }], strength: 0.15 },
  ],
};

export const BACK_FAR_RIGHT_PATCH: GroundLayerSpec = {
  id: "back-far-right-patch",
  sortY: 0,
  // fade: { to: { x: 0.64, y: 3 }, from: { x: 0.64, y: -2 }, angle: 65, strength: 1 },
  order: -2.9,
  plump: { top: 0.05, bottom: 0 },
  // fade: { side: "top", width: 0.25 },
  path: [
    { x: 0.62, y: -6.2 },
    { x: 0.583, y: -6.2 }, // tip
    { x: 0.604, y: -5.2 },
    { x: 0.606, y: -4 }, 
    { x: 0.62, y: -2 },
    { x: 0.62, y: 1.5 },
    { x: 0.75, y: 1.5 },
    { x: 0.8, y: 4 },
  ],
  fill: { color: { r: 212, g: 222, b: 238 }, shadow: { r: 117, g: 141, b: 197 }, shadowStrength: 0.3 },
  darkFill: { color: { r: 124, g: 136, b: 184 }, shadow: { r: 0, g: 0, b: 48 }, shadowStrength: 0.3 },
  shadows: [
    { path: [{ x: 0.66, y: -7 }, { x: 0.62, y: 2 }],
    profile: [{ k: 0, height: 14, blur: 12 }, { k: 1, height: 14, blur: 12 } ], strength: { start: 0.2, end: 0.25 }},
  ], 
  drops: [
    {
      path: [
        { x: 0.62, y: 1 },
        { x: 1.15, y: 4 },
      ],
      profile: [{ k: 0, reach: 0.06 }, { k: 0.5, reach: 0.06 }, { k: 1, reach: 0.04 }],
      strength: 0.12,
      blur: 0.005,
    },
  ],
};

export const BACK_FAR_RIGHT_BANK: GroundLayerSpec = {
  id: "back-far-right-bank",
  sortY: 0,
  order: -2.89,
  plump: 0,
  path: [
    { x: 1.15, y: 4 },
    { x: 0.68, y: -6.2 },
    { x: 0.61, y: -6.2 }, // tip
    { x: 0.625, y: -5.1 },
    { x: 0.627, y: -3.5 }, // clif stop
    { x: 0.65, y: 2.3 },
    { x: 0.7, y: 2.3 },
  ],
  fill: { color: { r: 212, g: 222, b: 238 }, shadow: { r: 117, g: 141, b: 197 }, shadowStrength: 0.3 },
  darkFill: { color: { r: 124, g: 136, b: 184 }, shadow: { r: 0, g: 0, b: 48 }, shadowStrength: 0.3 },
   shadows: [
    {
      path: [{ x: 0.6, y: -5.5 }, { x: 0.8, y: -5.5 } ],
      profile: [{ k: 0, height: 16, blur: 0.1 }, { k: 1, height: 16, blur: 0.1 }],
      strength: 0.17,
    } 
  ],
};

export const BACK_FAR_RIGHT_PATCH_2: GroundLayerSpec = {
  id: "back-far-right-patch-2",
  sortY: 0,
  order: -2.85,
  plump: 0.1,
  path: [
    { x: 1.15, y: 3.5 },
    { x: 1.15, y: 2 },
    { x: 0.668, y: -4.8 },
    { x: 0.674, y: -3.8 },
    { x: 0.683, y: -2.5 },
    { x: 0.63, y: 0.7, curve: { x: 0.67, y: -0.5 }},
    { x: 0.615, y: 1.4, curve: { x: 0.613, y: 1.2 }}, 
    { x: 0.616, y: 2.1, curve: { x: 0.614, y: 2 }}, 
    { x: 0.615, y: 3.5, curve: { x: 0.617, y: 2.5 }},  
  ],
  fill: { color: { r: 222, g: 230, b: 243 }, shadow: { r: 122, g: 147, b: 204 }, shadowStrength: 0.3 },
  darkFill: { color: { r: 142, g: 154, b: 198 }, topColor: { r: 139, g: 149, b: 194 }, shadow: { r: 1, g: 0, b: 64 }, shadowStrength: 0.1 },
  shadows: [
    { path: [{ x: 0.6683, y: -5.05 }, { x: 0.8, y: 3.5 }],
    profile: [{ k: 0.12, height: 8, blur: 0.2 }, { k: 0.19, height: 10.5, blur: 0.2 }, { k: 0.24, height: 10.5, blur: 0.2 }, { k: 0.28, height: 12, blur: 0.2 }, { k: 1, height: 8, blur: 0.2 }], strength: { start: 0.2, end: 0.2 }},
    
    { path: [{ x: 0.744, y: -4.6 }, { x: 0.7165, y: 3.5 }], within: 0, grow: false,
    profile: [{ k: 0.2, height: 16, blur: 0.2 }, { k: 1, height: 16, blur: 1.2 }], strength: { start: 0.02, end: 0.06 } },
    
    { path: [{ x: 0.792, y: -4.6 }, { x: 0.78, y: 3.5 }], within: 0, grow: false,
    profile: [{ k: 0.6, height: 16, blur: 0.4 }, { k: 1, height: 16, blur: 2 }], strength: { start: 0.04, end: 0.08 } },
      
    //water hill
    { path: [{ x: 0.6, y: 2.3 }, { x: 0.7, y: 7 }],
    profile: [{ k: 0, height: 6, blur: 0.2 }, { k: 1, height: 6, blur: 0.2 }], strength: 0.1 },
  ],
};

export const BACK_FAR_RIGHT_SHORE: GroundLayerSpec = {
  id: "back-far-right-shore",
  fade: { to: { x: 0.8, y: -9 }, from: { x: 0.8, y: -5 }, angle: 9 },
  sortY: 0,
  order: -2.8,
  plump: { top: 0, bottom: 0.25 }, 
  path: [
    { x: 1.15, y: 6 },
    { x: 1.15, y: -6 },
    { x: 0.92, y: -5.2, curve: { x: 1.1, y: -3 }},
    { x: 0.8, y: -6 }, 
    { x: 0.55, y: -6.69 },
    { x: 0.59, y: -6.23 }, //hill tip
    { x: 0.7, y: -5.85, curve: { x: 0.67, y: -6 }},
    { x: 0.67, y: -5, curve: { x: 0.8, y: -5.5 }}, // first dip
    { x: 0.7, y: -4, curve: { x: 0.66, y: -4.65 }},
    { x: 0.72, y: -3.2, curve: { x: 0.69, y: -3.6 }},
    { x: 0.75, y: -2.7, curve: { x: 0.75, y: -2.8 }},
    { x: 0.767, y: -0.5, curve: { x: 0.75, y: -1 } },
    { x: 0.75, y: 4 },
    { x: 0.8, y: 5 },  
    { x: 0.82, y: 6 },
  ],
  fill: { color: { r: 226, g: 234, b: 246 }, topColor: { r: 212, g: 221, b: 238 }, shadow: { r: 117, g: 141, b: 197 }, shadowStrength: 0.3 },
  darkFill: { color: { r: 144, g: 155, b: 200 }, topColor: { r: 229, g: 140, b: 188 }, shadow: { r: 0, g: 0, b: 55 }, shadowStrength: 0.3 },
  shadows: [
    { path: [{ x: 0.65, y: 1.8 }, { x: 1, y: 3.4 }],
    profile: [{ k: 0, height: 8, blur: 0.2 }, { k: 0.5, height: 3, blur: 0.2 }, { k: 1, height: 8, blur: 3 }], strength: 0.25 },
  ],
};

// Simple curling strip over the far right shore; edit the two sides independently.
export const BACK_FAR_RIGHT_SHORE_PATH: GroundLayerSpec = {
  id: "back-far-right-shore-path",
  sortY: 0,
  order: -2.75,
  plump: 0.04,
  path: [
    { x: 0.65, y: -6.22 }, // narrow starting tip
    { x: 0.76, y: -5.6, round: 0.9 },
    { x: 0.72, y: -4.08, round: 0.95 }, // a longer, looser outside bend
    { x: 0.835, y: -3.22, round: 0.85 },
    { x: 0.99, y: -3.25, round: 0.9 }, // shallow hollow before the wider drift
    { x: 1.15, y: -2.83, round: 0.8 },
    { x: 1.5, y: -2.15 },
    { x: 1.5, y: -2.9 },
    { x: 1.18, y: -3.3, round: 0.9 },
    { x: 1.03, y: -3.75, round: 0.75 },
    { x: 0.94, y: -3.69, round: 0.95 }, // inside edge follows its own softer contour
    { x: 0.86, y: -4.33, round: 0.85 },
    { x: 0.78, y: -4.8, round: 1 },
    { x: 0.8, y: -5.75, round: 1 },
    { x: 0.7, y: -6.1, round: 0.7 },
  ],
  fill: { color: { r: 226, g: 234, b: 245 }, topColor: { r: 219, g: 229, b: 242 }, shadow: { r: 117, g: 141, b: 197 }, shadowStrength: 0.2 },
  darkFill: { color: { r: 141, g: 151, b: 192 }, topColor: { r: 126, g: 138, b: 183 }, shadow: { r: 0, g: 0, b: 55 }, shadowStrength: 0.1 },
};

export const RIGHT_HILL_FAR: GroundLayerSpec = {
  id: "right-hill-far",
  plump: 1,
  path: [
    { x: 1.05, y: 14 },
    { x: 1.05, y: 3 },
    { x: 0.8, y: 2.7 },
    { x: 0.565, y: 3, curve: { x: 0.68, y: 3.2 }, smooth: true },
    { x: 0.558, y: 3.7, curve: { x: 0.555, y: 4 } },
    { x: 0.56, y: 3.9 },
    { x: 0.545, y: 5.25, curve: { x: 0.56, y: 4.9 } },
    { x: 0.538, y: 5.5, curve: { x: 0.537, y: 5.2 } },
    { x: 0.56, y: 6.3, round: 0.2 },
    { x: 0.55, y: 6.8, round: 0.4 },
    { x: 0.62, y: 8, round: 0.6 },
    { x: 0.675, y: 8.5 },
    { x: 0.69, y: 8.6 },
    { x: 0.72, y: 9.5 },
    { x: 1.2, y: 12 },
  ],
  fill: { color: { r: 230, g: 236, b: 247 }, shadow: { r: 125, g: 152, b: 208 } },
  darkFill: { color: { r: 150, g: 167, b: 208 }, topColor: { r: 139, g: 149, b: 197 }, shadow: { r: 3, g: 2, b: 70 } },
  drops: [
    {
      path: [
        { x: 0.538, y: 5.4 },
        { x: 0.56, y: 6.3 },
        { x: 0.61, y: 7.4 },
        { x: 0.64, y: 8 },
        { x: 0.69, y: 8.6 },
        { x: 0.72, y: 9.5 },
      ],
      profile: [{ k: 0, reach: 0.14, strength: 0.5 }, { k: 0.3, reach: 0.2, strength: 1 }, { k: 1, reach: 0.3, strength: 0.9 }],
      blur: 0.004,
    },
  ],
  shadows: [
    { path: [{ x: 0.5, y: -2 }, { x: 1.2, y: 12, curve: { x: 0.5, y: 5.5 } }],
      profile: [{ k: 0, height: 0, blur: 0.2 }, { k: 0.12, height: 8, blur: 0.2 }, { k: 0.17, height: 6, blur: 0.2 }, { k: 0.2, height: 6, blur: 0.2 }, { k: 0.25, height: 14, blur: 0.2 }, { k: 0.33, height: 28, blur: 0.2 }, { k: 0.5, height: 35, blur: 0.2 }, { k: 0.6, height: 48, blur: 0.2 }, { k: 1, height: 36, blur: 0.2 } ], round: { start: 0.1}, strength: { start: 0.2, end: 0.5 } },
    // Streaks on the slab's face, kept inside the face shadow above (index 0).
    { path: [{ x: 0.72, y: 5.2 }, { x: 0.72, y: 11, curve: { x: 0.75, y: 8 } }], within: 0,
      profile: [{ k: 0, height: 14, blur: 0.3 }, { k: 0.3, height: 14, blur: 0.7 }, { k: 0.8, height: 11, blur: 1.7 }, { k: 1, height: 9, blur: 3 } ], round: { start: 0.2}, strength: 0.14 },
    { path: [{ x: 0.655, y: 5.6  }, { x: 0.69, y: 10, curve: {x: 0.65, y: 7 }}], within: 0,
      profile: [{ k: 0, height: 8, blur: 0.4 }, { k: 0.5, height: 7, blur: 3 }, { k: 1, height: 15, blur: 5 } ], round: { start: 0.15}, strength: 0.12 },
    { path: [{ x: 0.9, y: 5.4 }, { x: 0.945, y: 12.5 }], within: 0,
      profile: [{ k: 0, height: 17, blur: 0.8 }, { k: 1, height: 27, blur: 3 } ], strength: 0.2 },
    ],
};

export const RIGHT_HILL_CLOSE: GroundLayerSpec = {
  // Close wedge on the right, in front of right-hill-far, pointing left onto its top.
  id: "right-hill-close",
  sortY: 4,
  plump: 1,
  fade: { from: { x: 0.905, y: 5.2 }, to: { x: 0.895, y: 6.3 } },
  path: [
    { x: 0.76, y: 4.7, round: 1 },
    { x: 0.94, y: 1.2, curve: { x: 0.84, y: 4.3 } },
    { x: 1.09, y: 1, curve: { x: 1.01, y: 3.8 } },
    { x: 1.09, y: 9.5 },
    { x: 0.99, y: 7.6, curve: { x: 1.04, y: 8.6 } },
    { x: 0.76, y: 4.7, curve: { x: 0.88, y: 5.6 } },
  ],
  shadows: [
    { path: [{ x: 0.91, y: 5.5 }, { x: 1.26, y: 7, curve: { x: 1.04, y: 5} }],
    profile: [{ k: 0, height: 0, blur: 0.3 }, { k: 0.2, height: 12, blur: 0.3 }, { k: 1, height: 8, blur: 0.2 } ], strength: 0.25 },
  ],
  fill: { color: { r: 241, g: 250, b: 255 }, topColor: { r: 229, g: 237, b: 248 }, shadow: { r: 125, g: 152, b: 208 }, shadowStrength: 0.55 },
  darkFill: { color: { r: 183, g: 192, b: 227 }, topColor: { r: 133, g: 144, b: 189 }, shadow: { r: 1, g: 0, b: 64 }, shadowStrength: 0.3 },
};
