import type { GroundLayerSpec } from '../../../ground-shapes/types';

// left side
export const BACK_FAR_LEFT_SHORE: GroundLayerSpec = {
  id: "back-far-left-shore",
  fade: { to: { x: 0.4, y: -8 }, from: { x: 0.4, y: -3.5 }, angle: -6 },
  sortY: 0,
  order: -2.8,
  plump: 0.3,
  path: [
    { x: -0.15, y: -4 },
    { x: 0.15, y: -3.9, round: 1 }, 
    { x: 0.25, y: -5.4 },
    { x: 0.34, y: -5.8 },
    { x: 0.55, y: -3.6, curve: { x: 0.45, y: -4.5 }},
    { x: 0.545, y: 2.4, curve: { x: 0.54, y: 0 }},
    { x: -0.015, y: 7 },
  ],
  fill: { color: { r: 226, g: 234, b: 246 }, topColor: { r: 212, g: 221, b: 238 }, shadow: { r: 117, g: 141, b: 197 }, shadowStrength: 0.3 },
  darkFill: { color: { r: 151, g: 174, b: 220 }, topColor: { r: 136, g: 149, b: 194 }, shadow: { r: 0, g: 0, b: 55 }, shadowStrength: 0.3 },
  shadows: [
    { path: [{ x: 0.57, y: -2 }, { x: 0, y: 3, curve: { x: 0.6, y: 1 } }],
      profile: [{ k: 0, height: 8, blur: 0.2 }, { k: 0.5, height: 3, blur: 0.2 }, { k: 1, height: 8, blur: 3 }], strength: 0.25 },
    { path: [{ x: 0.42, y: -2 }, { x: 0.16, y: -3, curve: { x: 0.4, y: -3 } }],
      profile: [{ k: 0, height: 0, blur: 0.2 }, { k: 0.4, height: 1, blur: 0.2 }, { k: 0.8, height: 1, blur: 0.2 }, { k: 1, height: 0, blur: 0.1 }], round: { end: 0.6 },  strength: 0.2 },
    { path: [{ x: 0.3, y: -5 }, { x: 0.1, y: -4.2 }],
      profile: [{ k: 0, height: 0, blur: 1 }, { k: 0.6, height: 1, blur: 0.2 }, { k: 0.8, height: 1, blur: 0.4 }, { k: 1, height: 0, blur: 0.1 }], round: { end: 0.6 },  strength: 0.2 },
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

export const BACK_FAR_LEFT: GroundLayerSpec = {
  id: "back-far-left",
  fade: { side: "bottom", width: 0.1 },
  sortY: 0,
  order: -3,
  plump: 0.05,
  path: [
    { x: -0.3, y: -6 },
    { x: 0.2, y: -5.2, curve: { x: 0.03, y: -5.1 } },
    { x: 0.44, y: -6.2 },
    { x: 0.542, y: -6.2 },
    { x: 0.542, y: -5.4, round: 0.2 },
    { x: 0.53, y: -4.2 },
    { x: 0.537, y: 0 },
    { x: -0.3, y: 0 },
  ],
  fill: { color: { r: 212, g: 222, b: 238 }, shadow: { r: 117, g: 141, b: 197 }, shadowStrength: 0.3 },
  darkFill: { color: { r: 124, g: 136, b: 184 }, shadow: { r: 0, g: 0, b: 48 }, shadowStrength: 0.3 },
  shadows: [
    { path: [{ x: 0.6, y: -5.4 }, { x: -0.4, y: -2 }],
      profile: [{ k: 0, height: 14, blur: 3}, { k: 1, height: 14, blur: 3 }], strength: 0.12 },
  ],
};

export const BACK_VERY_FAR_LEFT: GroundLayerSpec = {
  id: "back-very-far-left",
  fade: { side: "bottom", width: 0.1 },
  sortY: 0,
  order: -3.1,
  plump: 0.2,
  path: [
    { x: 0, y: -6.6 },
    { x: 0.14, y: -6.2 },
    { x: 0.18, y: -6.3 },
    { x: 0.26, y: -5.6 },
    { x: 0.5, y: -4 },
    { x: 0, y: 0 },
  ],
  fill: { color: { r: 212, g: 222, b: 238 }, shadow: { r: 117, g: 141, b: 197 }, shadowStrength: 0.3 },
  darkFill: { color: { r: 104, g: 114, b: 164 }, shadow: { r: 10, g: 0, b: 48 }, shadowStrength: 0.1 },
  shadows: [
    { path: [{ x: 0.3, y: -3 }, { x: -0.15, y: -5 }],
      profile: [{ k: 0, height: 14, blur: 1 }, { k: 1, height: 14, blur: 0.2 }], strength: 0.05 },
  ],
};

export const BACK_VERY_FAR_LEFT_2: GroundLayerSpec = {
  id: "back-very-far-left-2",
  fade: { side: "bottom", width: 0.1 },
  sortY: 0,
  order: -3.2,
  plump: 0.2,
  path: [
    { x: 0, y: -6.6 },
    { x: 0.14, y: -6.55 },
    { x: 0.18, y: -6.7, round: 1 },
    { x: 0.26, y: -6.4 },
    { x: 0.5, y: -5.4 },
    { x: 0, y: -2 },
  ],
  fill: { color: { r: 212, g: 222, b: 238 }, shadow: { r: 117, g: 141, b: 197 }, shadowStrength: 0.3 },
  darkFill: { color: { r: 94, g: 101, b: 144 }, shadow: { r: 10, g: 0, b: 48 }, shadowStrength: 0.1 },
  shadows: [
    { path: [{ x: 0.3, y: -3 }, { x: -0.15, y: -5 }],
      profile: [{ k: 0, height: 14, blur: 1 }, { k: 1, height: 14, blur: 0.2 }], strength: 0.05 },
  ],
};

export const BACK_MID_LEFT: GroundLayerSpec = {
  id: "back-mid-left",
  fade: { side: "top", width: 0.3, angle: 0 },
  sortY: 0,
  order: -2,
  plump: 0.3,
  path: [
    { x: -0.15, y: 2 },
    { x: -0.15, y: -5 },
    { x: 0.4, y: -5, },
    { x: 0.55, y: -3.63, curve: {x: 0.52, y: -4 }},
    { x: 0.5, y: 0.4, curve: {x: 0.35, y: 1}},
    { x: 0.526, y: 2.4, curve: {x: 0.535, y: 0.8 }},
    { x: 0.529, y: 3.4, curve: { x: 0.524, y: 3 }},
    { x: 0.48, y: 4, curve: { x: 0.54, y: 3.8 }},
    { x: 0.45, y: 4.1, curve: { x: 0.4, y: 4.2 }},
    { x: 0, y: 2 },
  ],
  fill: { color: { r: 222, g: 230, b: 243 }, shadow: { r: 122, g: 147, b: 204 }, shadowStrength: 0.3 },
  darkFill: { color: { r: 142, g: 154, b: 198 }, topColor: { r: 139, g: 149, b: 194 }, shadow: { r: 1, g: 0, b: 64 }, shadowStrength: 0.3 },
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
      profile: [{ k: 0, height: 0, blur: 0.2 }, { k: 1, height: 3, blur: 0.2 }], strength: 0.2 },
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
    { from: { x: 0.16, y: -2.4 }, to: { x: 0.16, y: -3 } },
    { from: { x: 0.4, y: 2.4 }, to: { x: 0.4, y: -1 }, angle: 10 },
    { from: { x: 0, y: 2 }, to: { x: 0, y: -1 }, angle: -3 },
  ],
  plump: 0.2,
  path: [
    { x: -0.14, y: 14 },
    { x: -0.14, y: -1 },
    { x: 0.4, y: -3 },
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
    { path: [{ x: 0.34, y: 3 }, { x: 0.34, y: 6 }], within: 0, 
      profile: [{ k: 0, height: 20, blur: 0.1 }, { k: 1, height: 16, blur: 3 }], strength: 0.15 },
    ],
  fill: { color: { r: 230, g: 236, b: 247 }, topColor: { r: 222, g: 230, b: 243 }, shadow: { r: 125, g: 152, b: 208 } },
  darkFill: { color: { r: 146, g: 158, b: 204 }, topColor: { r: 139, g: 149, b: 197 }, shadow: { r: 1, g: 0, b: 64 }, shadowStrength: 0.3 },
};

export const LEFT_HILL_CLOSE: GroundLayerSpec = {
  id: "left-hill-close",
  order: 1,
  plump: 0.4,
  fade: { side: "top", width: 0.25, angle: -2 },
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
    { path: [{ x: 0, y: 7.65 }, { x: 0.38, y: 9.0, curve: { x: 0.4, y: 6 } }],
      profile: [{ k: 0, height: 0, blur: 1 }, { k: 0.35, height: 2.4, blur: 0.2 }, { k: 1, height: 0.25, blur: 2 }], strength: 0.15 },
    { path: [{ x: 0, y: 8.65 }, { x: 0.2, y: 10.0, curve: { x: 0.3, y: 8 } }],
      profile: [{ k: 0, height: 0, blur: 1 }, { k: 0.35, height: 2.4, blur: 0.2 }, { k: 1, height: 0.25, blur: 2 }], strength: 0.25 },
    ],
  fill: { color: { r: 230, g: 236, b: 247 }, topColor: { r: 222, g: 230, b: 243 }, shadow: { r: 125, g: 152, b: 208 } },
  darkFill: { color: { r: 150, g: 167, b: 208 }, topColor: { r: 146, g: 156, b: 206 }, shadow: { r: 3, g: 2, b: 78 } },
};

// right side
export const RIGHT_MID_BACK: GroundLayerSpec = {
  // Bank behind right-hill-far, rising toward the right edge.
  id: "right-mid-back",
  sortY: 0,
  order: -2,
  plump: 0.4,
  path: [
    { x: 1.1, y: 5 },
    { x: 0.58, y: 5 },
    { x: 0.6, y: 2.4, round: 1 },
    { x: 0.62, y: 1.6 },
    { x: 0.66, y: 1},
    { x: 0.7, y: 0 },
    { x: 1.1, y: 0 },
  ],
  fill: { color: { r: 222, g: 230, b: 243 }, shadow: { r: 122, g: 147, b: 204 }, shadowStrength: 0.3 },
  darkFill: { color: { r: 151, g: 167, b: 214 }, shadow: { r: 1, g: 0, b: 73 }, shadowStrength: 0.3 },
};

export const RIGHT_HILL_CLOSE: GroundLayerSpec = {
  // Close wedge on the right, in front of right-hill-far, pointing left onto its top.
  id: "right-hill-close",
  sortY: 4,
  plump: 0.6,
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
    profile: [{ k: 0, height: 0, blur: 0.3 }, { k: 0.2, height: 12, blur: 0.3 }, { k: 1, height: 8, blur: 0.2 } ], strength: 0.4 },
  ],
  fill: { color: { r: 238, g: 243, b: 250 }, shadow: { r: 129, g: 156, b: 212 } },
  darkFill: { color: { r: 144, g: 157, b: 194 }, topColor: { r: 156, g: 166, b: 212 }, shadow: { r: 3, g: 2, b: 70 }},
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
        { x: 0.538, y: 5.3 },
        { x: 0.56, y: 6.3 },
        { x: 0.61, y: 7.4 },
        { x: 0.64, y: 8 },
        { x: 0.69, y: 8.6 },
        { x: 0.72, y: 9.5 },
      ],
      profile: [{ k: 0, reach: 0.14, strength: 0.5 }, { k: 0.3, reach: 0.2, strength: 1 }, { k: 1, reach: 0.3, strength: 0.9 }],
      blur: 0.002,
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

// Simple right-shore scaffold with the left shore's palette.
export const BACK_FAR_RIGHT_SHORE: GroundLayerSpec = {
  id: "back-far-right-shore",
  // fade: { to: { x: 0.775, y: -8 }, from: { x: 0.775, y: -3.5 }, angle: 6 },
  sortY: 0,
  order: -2.8,
  plump: 0.2,
  path: [
    { x: 1.15, y: 2.4 },
    { x: 1.15, y: -6 },
    { x: 0.92, y: -5.2, curve: { x: 1.1, y: -3 }},
    { x: 0.8, y: -6 }, 
    { x: 0.65, y: -6.22 },
    { x: 0.615, y: -6.2 }, //hill tip
    { x: 0.67, y: -5, curve: { x: 0.7, y: -5.5 }}, // first dip
    { x: 0.7, y: -4, curve: { x: 0.66, y: -4.65 }},
    { x: 0.77, y: -2.8 },
    { x: 0.77, y: -1 },
    { x: 0.7, y: -1 },  
    { x: 0.63, y: 2.4 },
  ],
  fill: { color: { r: 226, g: 234, b: 246 }, topColor: { r: 212, g: 221, b: 238 }, shadow: { r: 117, g: 141, b: 197 }, shadowStrength: 0.3 },
  darkFill: { color: { r: 151, g: 174, b: 220 }, topColor: { r: 136, g: 149, b: 194 }, shadow: { r: 0, g: 0, b: 55 }, shadowStrength: 0.3 },
  shadows: [
    // { path: [{ x: 0.65, y: 1.5 }, { x: 1.15, y: 1.5 }],
    //  height: 3, blur: 1, strength: 0.2 },
  ],
  drops: [{
    path: [{ x: 0.63, y: 2.4 }, { x: 1.15, y: 2.4 }],
    reach: 0.06,
    strength: 0.22,
    blur: 0.005,
  }],
};

export const BACK_FAR_RIGHT_PATCH: GroundLayerSpec = {
  id: "back-far-right-patch",
  sortY: 0,
  order: -2.9,
  plump: 0.1,
  // fade: { side: "top", width: 0.25 },
  path: [
    { x: 1.15, y: -3.8 },
    { x: 0.615, y: -6.2 }, // tip
    { x: 0.62, y: -5 },
    { x: 0.64, y: -3 }, 
    { x: 0.59, y: -2, curve: { x: 0.585, y: -3 } }, // snow bank
    { x: 0.593, y: 0 },
    { x: 0.6, y: 1.2 },
    { x: 0.63, y: 2, curve: { x: 0.61, y: 2 }}, 
    { x: 1.15, y: 3 },
  ],
  fill: { color: { r: 219, g: 228, b: 242 }, topColor: { r: 212, g: 222, b: 238 }, shadow: { r: 117, g: 141, b: 197 }, shadowStrength: 0.3 },
  darkFill: { color: { r: 138, g: 155, b: 202 }, topColor: { r: 130, g: 143, b: 189 }, shadow: { r: 0, g: 0, b: 52 }, shadowStrength: 0.3 },
};

export const BACK_FAR_RIGHT_PATCH_2: GroundLayerSpec = {
  id: "back-far-right-patch-2",
  sortY: 0,
  order: -2.85,
  plump: 0.15,
  path: [
    { x: 1.15, y: -4.9 },
    { x: 0.667, y: -4.8 },
    { x: 0.69, y: -3 },
    { x: 0.615, y: 1.6 },
    { x: 1.15, y: 2.7 },
  ],
  fill: { color: { r: 223, g: 231, b: 244 }, topColor: { r: 212, g: 222, b: 238 }, shadow: { r: 117, g: 141, b: 197 }, shadowStrength: 0.3 },
  darkFill: { color: { r: 245, g: 165, b: 211 }, topColor: { r: 133, g: 146, b: 192 }, shadow: { r: 0, g: 0, b: 54 }, shadowStrength: 0.3 },
};

export const BACK_FAR_RIGHT: GroundLayerSpec = {
  id: "back-far-right",
  sortY: 0,
  order: -3,
  plump: 0,
  path: [
    { x: 1.155, y: 0 },
    { x: 1.05, y: -5.7},
    { x: 0.8, y: -6 }, 
    { x: 0.65, y: -6.22 },
    { x: 0.6, y: -6.19 },  // tip
    { x: 0.594, y: -5, round: 0.4 },  // cliff 
    { x: 0.605, y: -2 },
    { x: 0.604, y: 0 }, // base
  ],
  fill: { color: { r: 212, g: 222, b: 238 }, shadow: { r: 117, g: 141, b: 197 }, shadowStrength: 0.3 },
  darkFill: { color: { r: 124, g: 136, b: 184 }, shadow: { r: 0, g: 0, b: 48 }, shadowStrength: 0.3 },
  shadows: [
    { path: [{ x: 0.565, y: -5 }, { x: 1.155, y: -2.8 }],
      profile: [{ k: 0, height: 20, blur: 0.2 }, { k: 1, height: 20, blur: 0.2 }], strength: 0.15 },
  ],
};
