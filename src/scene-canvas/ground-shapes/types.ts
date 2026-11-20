// src/scene-canvas/ground-shapes/types.ts

import type { RGB } from "../modifiers/index";
import type { Bursts } from "./shared/burst-timing";

// x: canvas fraction (0 = left edge, 1 = right edge).
// y: ground rows below the horizon (0 = horizon line), fractional allowed.
export interface GroundPoint {
  x: number;
  y: number;
  // Ripple zones only: false marks the edge arriving here as an end cap.
  // It still closes/clips the area, but does not shape a ripple. Mark two caps.
  line?: boolean;
  // Quadratic control point for the segment arriving at this point.
  // "smooth" mirrors the previous segment's control through the previous point, so the join has no kink.
  curve?: { x: number; y: number } | "smooth";
  // Rounds this corner into a smooth arc, 0 = sharp, 1 = as round as the shorter edge allows.
  // Applies when both edges meeting here are straight (no `curve` on this point or the next).
  round?: number;
  // Makes the join at this point seamless: the next curve's control is kept at its distance but
  // snapped onto this point's incoming tangent, in screen space. A straight next edge bends
  // the incoming curve instead.
  smooth?: boolean;
  // Softens the edge arriving at this point, blending it into what's behind; blur as percent of canvas height,
  // like the layer's `blur`. The rest of the outline stays crisp.
  soft?: number;
}

// Flat surface color; shading comes from the scene light at draw time.
export interface GroundFill {
  color: RGB;
  // Blends from this at the visible left edge to `color` at the visible right edge.
  // When present, this horizontal blend takes priority over topColor and nearColor.
  leftColor?: RGB;
  // Blends from `color` at the horizon to this at the bottom of the screen, in screen space,
  // so neighboring layers sharing it (river + lake) stay seamless.
  nearColor?: RGB;
  // Blends from this at the shape's top edge to `color` lower down, so the top can match the layer behind.
  // `topDepth` is how many rows below the top the blend finishes; default: the whole visible shape.
  topColor?: RGB;
  topDepth?: number;
  // Share of the blend, 0..1, that stays topColor before easing into `color`. Default 0.
  topHold?: number;
  shadow: RGB;
  // Peak shadow opacity, 0..1.
  shadowStrength?: number;
}

// Nonnegative rim amount; values above 1 give a wider, stronger rim.
export type GroundPlump = number | { top: number; bottom: number };

export interface GroundOpacityCycle {
  // Fully invisible gap before the first event and between events, in seconds.
  waitSec: readonly [number, number];
  // Total visible event, including its rise, hold, and fall.
  durationSec: readonly [number, number];
  fadeInSec?: number;
  fadeOutSec?: number;
  alpha?: number;
  seed?: number;
}

export interface GroundLayerSpec {
  id: string;
  path: readonly GroundPoint[];
  // Remove this area from the baked surface and its shadows (e.g. keep a water channel clear).
  cutout?: readonly GroundPoint[];
  // Without a fill the layer paints no surface, only what it carries (e.g. a far forest).
  fill?: GroundFill;
  darkFill?: GroundFill;
  // Animate composition opacity without invalidating the baked surface/shadows.
  opacityCycle?: GroundOpacityCycle;
  // Distant tree lines painted into this layer, in array order (last draws on top).
  forest?: GroundForestSpec | readonly GroundForestSpec[];
  // Coordinated ripple patterns generated inside closed, ground-style outlines.
  rippleZones?: readonly GroundRippleZoneSpec[];
  // Animated foam puffs along a shore, drawn live like ripples.
  puffs?: readonly GroundPuffSpec[];
  // Snow blown off a point, sweeping toward the viewer and swelling as it comes; drawn live like ripples.
  blowingSnow?: readonly GroundBlowingSnowSpec[];
  // Slowly drifting Gaussian haze, drawn live from a cached texture.
  haze?: readonly GroundHazeSpec[];
  // Light-driven volume shading. Off for flat surfaces like water.
  shade?: boolean;
  // Layering among ground layers sharing a ridge row: lower draws first.
  order?: number;
  // Overrides the ridge as the sort position, e.g. water that must stay behind flanking hills.
  sortY?: number;
  // Fades the layer to transparent toward `side` over `width`. Pass several to combine, e.g. sides and bottom.
  fade?: GroundFade | GroundLineFade | readonly (GroundFade | GroundLineFade)[];
  // Gaussian blur on the whole rendered layer, in percent of canvas height. Softens its edges into what's behind.
  blur?: number;
  // 0..1: soft edge light. A number is uniform; top/bottom blend vertically across the visible shape.
  plump?: GroundPlump;
  // Soft contact shadow cast onto the layers behind, just outside this layer's outline.
  castShadow?: GroundCastShadow;
  // Light-independent ambient occlusion: a halo on the layers behind the outline, kept within the
  // shape's horizontal extent.
  occlusion?: GroundOcclusion;
  // Hand-placed shadows inside this layer: level boxes or gaussian strokes along a line.
  shadows?: readonly GroundShadowSpot[];
  // Hand-placed occlusion hanging straight down from a line, onto whatever is behind this layer.
  drops?: readonly GroundDrop[];
  // Optional separate cached drop pass, allowing effects between drops and terrain.
  dropsPass?: { sortY: number; order: number };
}

export interface GroundHazeSpec {
  center: { x: number; y: number };
  // Full ellipse dimensions, as fractions of canvas width and height.
  width: number;
  height: number;
  color: RGB;
  darkColor: RGB;
  alpha?: number;
  periodSec?: number;
  seed?: number;
}

export interface ResolvedGroundHaze extends Omit<GroundHazeSpec, "center"> {
  center: { x: number; row: number };
}

// A level box: from/to are opposite corners. Darkest along one edge, oval fade elsewhere.
export interface GroundShadowBox {
  from: { x: number; y: number };
  to: { x: number; y: number };
  strength?: number;
  // Stretches the shadow horizontally at the same level, away from the light, by this fraction of
  // canvas width. Both ends keep an oval fade. Default 0.2; 0 keeps it to the spot.
  extend?: number;
  // Which edge of the region is darkest. "top" suits shadows cast from a layer behind. Default "bottom".
  anchor?: "top" | "bottom";
}

// One profile anchor: k is the position along the line (0 = first path point, 1 = last).
// Height and blur use the stroke's grow setting: canvas height by default,
// or width-scaled reference height for grow:false (shared/sceneSizing).
// Blur falls back to the stroke's blur.
// An anchor without `height` only sets strength: width and blur ease past it from the anchors around it.
export interface GroundShadowAnchor {
  k: number;
  height?: number;
  blur?: number;
  // Opacity at this anchor, 0..1, eased between anchors; anchors without it follow the stroke's `strength`.
  strength?: number;
}

// A gaussian blur along an open line: straight, or curved with `curve` / `smooth` like layer paths.
export interface GroundShadowStroke {
  path: readonly GroundPoint[];
  // Defaults to true: thickness/blur scale with canvas height. False uses width-calibrated sizing.
  grow?: boolean;
  // Thickness perpendicular to the line, as percent of the selected size basis. Default 3.
  height?: number;
  // Varies the spread along the line: k is the position along it (0 = start, 1 = end), height as above.
  // Eases between anchors and holds the nearest value past the first and last. Overrides `height`.
  profile?: readonly GroundShadowAnchor[];
  // Edge softness as percent of the selected size basis. Lower is crisper.
  // Default: `height` without a profile, 60% of the profile's largest height with one.
  blur?: number;
  // End caps of a profiled stroke: how far each bulges past its endpoint, 0 = flat, 1 = semicircle.
  // A number sets both ends. Default: 1, or 0 when anchors set their own blur.
  round?: number | { start?: number; end?: number };
  // Peak opacity, 0..1. `{ start, end }` blends from the first path point to the last. Default 0.5.
  strength?: number | { start?: number; end?: number };
  // Only show inside another shadow of this layer: its index in `shadows` (0 = first). This shadow is
  // masked by that one's soft shape, so it deepens part of it without spilling outside.
  within?: number;
  // One solid fill of the band's outline in the shadow color at `strength`, with no blur or gradient.
  // Pairs with `within`, whose mask gives it soft edges.
  flat?: boolean;
  // Paints this stroke in its own color instead of the layer's shadow color; `darkColor` for dark mode
  // falls back to `color`. Pairs with `within` to tint part of another shadow.
  color?: RGB;
  darkColor?: RGB;
}

export type GroundShadowSpot = GroundShadowBox | GroundShadowStroke;

// Occlusion that hangs straight down from `path`, darkest on the line and gone `reach` below it.
// Drawn before the layer's fill, so whatever falls on the shape itself is covered.
export interface GroundDrop {
  // Open line, two points or more, same units as layer paths (`curve` / `smooth` work).
  path: readonly GroundPoint[];
  // Fall length as a fraction of canvas height, the same along the whole line. Not needed with `profile`.
  reach?: number;
  // Varies the reach (and optionally strength) along the line instead: k is the position (0 = start, 1 = end);
  // eases between stops. A stop without `reach` or `strength` uses the drop's own value.
  profile?: readonly { k: number; reach?: number; strength?: number }[];
  // Peak opacity, 0..1. Default 0.5.
  strength?: number;
  // Softens the drop's sides and ends, as a fraction of canvas height. Default 0.004.
  blur?: number;
}

export interface ResolvedDrop {
  path: readonly ResolvedGroundPoint[];
  reach: number;
  profile?: readonly { k: number; reach: number; strength: number }[];
  strength: number;
  blur: number;
}

export interface GroundOcclusion {
  // Halo reach as a fraction of canvas height.
  reach: number;
  strength?: number;
  // 0 = even all around, 1 = pushed mostly below the outline. Default 0.5.
  skew?: number;
  // Fades the halo out toward a side, independent of the layer's own fade.
  fade?: GroundFade;
  // Only fall straight down from the outline (pooling under overhangs), never beside its edges. Default true;
  // false spreads it within the shape's full width instead.
  below?: boolean;
}

export interface GroundCastShadow {
  // Shadow reach as a fraction of canvas height.
  reach: number;
  strength?: number;
  // Only shade above this ground row (same units as path y), e.g. to keep it off water below.
  untilY?: number;
}

export interface GroundFade {
  // Fraction of the fade applied, 0..1. Default 1; 0.5 retains half the opacity at the faded edge.
  strength?: number;
  // left/right/both fade across the visible width; top/bottom fade across the visible height.
  side: "left" | "right" | "both" | "top" | "bottom";
  // Fraction of the visible span the fade covers; with "both", split between the two ends.
  width: number;
  // Shape of the falloff across the fade zone: keep = t^curve, t from 0 at the faded edge to 1.
  // 1 = linear, >1 = soft and late (blurry), <1 = quick then eased (crisp). Default: a gentle ease-in.
  curve?: number;
  // Full manual falloff as [t, keep] pairs, both 0..1. Overrides `curve`.
  stops?: readonly (readonly [number, number])[];
  // Tilts the fade line, in degrees; 0 keeps it level (top/bottom) or upright (left/right). Positive is clockwise.
  angle?: number;
  // Only fade the top of the layer, this many rows down from its highest point; below stays opaque.
  depth?: number;
}

export interface GroundRippleZoneSpec {
  // Used by puff emitters to follow this zone's edge-wave cycle.
  id: string;
  // Closed area; same coordinates, curves, rounding and smooth joins as ground shapes.
  // Mark its two end edges with line: false on their destination points.
  path: readonly GroundPoint[];
  // Open wave bands between the side boundaries, each with its own timing. Minimum 2, default 5.
  lines?: number;
  // Average seconds for an approach/splash/retreat cycle. Default 18.
  period?: number;
  // Seconds the edge wave stays hidden at the bank while puffs play. Default 1.
  splashSec?: number;
  // Stroke width in percent of canvas height. Default 0.18.
  width?: number;
  color?: RGB;
  darkColor?: RGB;
  alpha?: number;
  seed?: number;
  // Temporary authoring overlay. Remove this to hide it; has no effect on wave geometry.
  debugFill?: { color: RGB; alpha?: number };
  // Opacity multiplier at the far/top end, easing toward 1 at the bottom. Default 0.12.
  topAlpha?: number;
  // Seconds for the broad visibility patches to travel along a wave. Default period * 1.4.
  lengthPeriod?: number;
}

export interface ResolvedRippleZone {
  id: string;
  topAlpha: number;
  lengthPeriod: number;
  splashSec: number;
  path: readonly ResolvedGroundPoint[];
  lines: number;
  period: number;
  width: number;
  color: RGB;
  darkColor: RGB;
  alpha: number;
  seed: number;
  debugFill?: { color: RGB; alpha?: number };
}

// Soft dots that appear at seeded spots along `path`, drift a little off it, and fade out to respawn elsewhere.
export interface GroundPuffMotion {
  // Offsets from the launch point in local perspective-row heights: x right, y down.
  // Starts at (0, 0), bends through curve, and finishes at to. Negative curve.y rises.
  curve: { x: number; y: number };
  to: { x: number; y: number };
  // Per-flight control-point variation in the same units. Default 0.12.
  jitter?: number;
}

export interface GroundPuffSpec {
  // Launch from a zone bank when its edge wave arrives. No separate ripple or clock.
  zone?: { id: string; side: "left" | "right"; along?: readonly [number, number] };
  // Independent emitters can still use an open spawn line. Not needed with zone.
  path?: readonly GroundPoint[];
  // Which side puffs drift to, relative to walking the path from start to end. Default "both".
  side?: "both" | "left" | "right";
  // Puffs alive at once. Default 12.
  count?: number;
  // Seconds one puff lives. Default 3.
  life?: number;
  // Speed multiplier on top of `life`: 2 = twice as fast. Default 1.
  speed?: number;
  // How far a puff drifts off the path over its life, in local row heights. Default 0.4.
  drift?: number;
  // Optional curved flight in screen directions, replacing side/drift motion.
  motion?: GroundPuffMotion;
  // Launch in timed spills like blowing snow. In-flight puffs finish after a spill ends.
  bursts?: Bursts;
  // Radius range at the bottom of the screen, in percent of canvas height. Default [0.12, 0.3].
  size?: readonly [number, number];
  color?: RGB;
  darkColor?: RGB;
  // Peak opacity, 0..1. Default 0.7.
  alpha?: number;
  seed?: number;
}

export interface ResolvedPuff {
  zone?: { ripple: ResolvedRippleZone; side: "left" | "right"; along?: readonly [number, number] };
  motion?: GroundPuffMotion;
  bursts?: Bursts;
  path: readonly ResolvedGroundPoint[];
  side: "both" | "left" | "right";
  count: number;
  life: number;
  drift: number;
  size: readonly [number, number];
  color: RGB;
  darkColor: RGB;
  alpha: number;
  seed: number;
}

// Soft snow puffs that leave `from`, sweep along a curve through `curve` to `to` (same units as layer paths),
// fanning out, speeding up and growing as they travel, then fade and respawn.
export interface GroundBlowingSnowSpec {
  from: { x: number; y: number };
  to: { x: number; y: number };
  // Control point bending the sweep; default: a straight run.
  curve?: { x: number; y: number };
  // How far each puff's control point strays from `curve`, as a fraction of canvas width, so puffs take
  // different paths between the same ends. Default 0.06.
  curveJitter?: number;
  // Puffs in flight at once. Default 24.
  count?: number;
  // Seconds one puff takes to travel. Default 2.2.
  life?: number;
  // Speed multiplier on top of `life`. Default 1.
  speed?: number;
  // Sideways scatter at the origin and at the end, as fractions of canvas width. Default [0.004, 0.08].
  spread?: readonly [number, number];
  // Radius at the origin and at the end, in percent of canvas height. Default [0.15, 1.4].
  size?: readonly [number, number];
  // Gust clock: the share of puffs in flight swings between `min` and 1 every `periodSec`.
  gust?: { min: number; periodSec: number };
  // Fires in spills instead of continuously, each `duration` seconds long (or random within a [min, max] range
  // per spill), ramping up and down. A number
  // `every` places one spill at a random moment in each window that long; a [min, max] range makes each gap
  // between spill starts random within it. Puffs in flight finish after a spill ends. Default: continuous.
  bursts?: { every: number | readonly [number, number]; duration: number | readonly [number, number] };
  // How far the whole stream swings sideways at its strongest, as a fraction of canvas width. It swings
  // irregularly, calm at times and stronger at others. Default 0.04.
  sway?: number;
  // Color the fog blends to as it travels (from `fromColor`). Default: `color` / `darkColor`.
  hazeColor?: RGB;
  darkHazeColor?: RGB;
  // Draw the snow particles. false leaves only the fog, e.g. for snow drifting away in the distance. Default true.
  particles?: boolean;
  // Fog cloud radius at the origin and at the end, as fractions of canvas height. Growing reads as coming toward
  // the viewer, shrinking as drifting away. Default [0.06, 0.24].
  hazeSize?: readonly [number, number];
  // Peak opacity of the large soft fog drifting along the stream, separate from the puffs; 0 turns it off. Default 0.35.
  haze?: number;
  // Share of the flight after which a puff condenses from a soft clump into a crisp snow crystal. Default 0.55.
  flakeFrom?: number;
  // A `chance` share of crystals land on the screen partway through the flight and hold there for `holdSec`
  // before fading. `scatter` is how far they can drift off the path before landing, as a fraction of the
  // canvas's larger side (default 0.15). Default: none stick.
  stick?: { chance: number; holdSec: readonly [number, number]; scatter?: number };
  // Color at the origin, blending to `color` (and `darkColor`) by the end of the flight. Default: no change.
  fromColor?: RGB;
  darkFromColor?: RGB;
  color?: RGB;
  darkColor?: RGB;
  // Peak opacity, 0..1. Default 0.55.
  alpha?: number;
  seed?: number;
}

export interface ResolvedBlowingSnow {
  from: { x: number; row: number };
  to: { x: number; row: number };
  curve?: { x: number; row: number };
  curveJitter: number;
  count: number;
  life: number;
  spread: readonly [number, number];
  size: readonly [number, number];
  gust?: { min: number; periodSec: number };
  bursts?: { every: number | readonly [number, number]; duration: number | readonly [number, number] };
  sway: number;
  haze: number;
  particles: boolean;
  hazeSize: readonly [number, number];
  hazeColor: RGB;
  darkHazeColor: RGB;
  flakeFrom: number;
  stick?: { chance: number; holdSec: readonly [number, number]; scatter: number };
  fromColor: RGB;
  darkFromColor: RGB;
  color: RGB;
  darkColor: RGB;
  alpha: number;
  seed: number;
}

// Same units as path points.
export interface GroundForestSpec {
  // The band the trees stand on, from `from` to `to`. Each stop lifts the line by `h` rows at `k`
  // (0 = from, 1 = to); the line runs straight between stops.
  line: {
    from: { x: number; y: number };
    to: { x: number; y: number };
    stops?: readonly { k: number; h: number }[];
  };
  // Trees spread along the line; each picks a variant from the seed.
  count: number;
  seed?: number;
  // Which tree set to draw. Default "far".
  trees?: "far" | "mid";
  // Exact snow-cap color after atmospheric depth tinting. Omit to use the tree palette.
  snowColor?: RGB;
  // Night override; falls back to snowColor, then the depth-tinted palette.
  darkSnowColor?: RGB;
  // Atmospheric depth, 0 (closest, colors as authored) to 10 (fully haze-colored): trees blend toward the haze color,
  // flattening into a silhouette. Set per forest, independent of the rows it stands on. Default 0.
  depth?: number;
  // Base tree height as a fraction of canvas height. Defaults per set.
  size?: number;
}

export interface ResolvedForest {
  snowColor?: RGB;
  darkSnowColor?: RGB;
  // The line's corners in order, x in pixels, row as an absolute grid row.
  line: readonly { x: number; row: number }[];
  count: number;
  seed: number;
  trees: "far" | "mid";
  size?: number;
  depth: number;
}

// Fades across a band set by two points (same units as path): fully kept at `from`, gone at `to`.
export interface GroundLineFade {
  // Fraction of the fade applied, 0..1. Default 1; 0 disables the fade.
  strength?: number;
  from: { x: number; y: number };
  to: { x: number; y: number };
  // Tilts the fade in degrees, turning `to` around `from` on screen without changing the band's length.
  // Positive is clockwise. Keeps tilting predictable, since x and y use very different scales near the horizon.
  angle?: number;
  curve?: number;
  stops?: readonly (readonly [number, number])[];
}

export interface ResolvedLineFade {
  strength?: number;
  from: { x: number; row: number };
  to: { x: number; row: number };
  angle?: number;
  curve?: number;
  stops?: readonly (readonly [number, number])[];
}

// Path resolved against the grid during composition: x in pixels, row as an absolute grid row.
export interface ResolvedGroundPoint {
  x: number;
  row: number;
  line?: boolean;
  curve?: { x: number; row: number };
  round?: number;
  smooth?: boolean;
  soft?: number;
}

export interface GroundLayerPayload {
  // The layer's id, so its bitmap can be reused while a resize is in progress.
  id: string;
  dropOnly?: boolean;
  path: readonly ResolvedGroundPoint[];
  cutout?: readonly ResolvedGroundPoint[];
  fill?: GroundFill;
  darkFill?: GroundFill;
  opacityCycle?: GroundOpacityCycle;
  forest?: readonly ResolvedForest[];
  rippleZones?: readonly ResolvedRippleZone[];
  puffs?: readonly ResolvedPuff[];
  blowingSnow?: readonly ResolvedBlowingSnow[];
  haze?: readonly ResolvedGroundHaze[];
  shade: boolean;
  fades: readonly (GroundFade | ResolvedLineFade)[];
  blur: number;
  plump: GroundPlump;
  castShadow?: GroundCastShadow & { untilRow?: number };
  occlusion?: GroundOcclusion;
  shadows: readonly ResolvedShadowSpot[];
  drops: readonly ResolvedDrop[];
}

export interface ResolvedShadowBox {
  kind: "box";
  left: number;
  right: number;
  topRow: number;
  bottomRow: number;
  strength: number;
  extendPx: number;
  anchor: "top" | "bottom";
}

export interface ResolvedShadowStroke {
  kind: "stroke";
  grow?: boolean;
  path: readonly ResolvedGroundPoint[];
  height: number;
  profile?: readonly GroundShadowAnchor[];
  blur?: number;
  round?: { start?: number; end?: number };
  strength: { start: number; end: number };
  within?: number;
  flat: boolean;
  color?: RGB;
  darkColor?: RGB;
}

export type ResolvedShadowSpot = ResolvedShadowBox | ResolvedShadowStroke;
