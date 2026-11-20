// src/scene-canvas/ground-shapes/tree/skeleton.ts

import { seeded01 } from "../../modifiers/index";
import type { Pt } from "../shared/geometry";

// Units are shares of tree height H, measured from the base. y negative = up.
export interface SpinePoint {
  x: number;
  y: number;
  w: number;
}

export interface TrunkParams {
  // Trunk length before the crown takes over, share of H.
  height: number;
  // Overall tilt in radians; negative leans left.
  lean: number;
  // Sideways bow at its peak, share of H; sign picks the side.
  bend: number;
  // Where along the trunk the bow peaks, 0..1.
  bendAt: number;
  baseWidth: number;
  topWidth: number;
  // Extra width at the ground that fades out quickly going up.
  flare: number;
  // Seeded sideways irregularity per segment, share of H.
  wobble: number;
  // Depth of the curved bottom edge as a share of the base width; 0 is a flat cut.
  baseRound: number;
  // Round shading across the trunk's width, following its lean and bend.
  // Where the highlight sits across the trunk, 0 at the left edge to 1 at the right.
  highlightAt: number;
  // Brightness boost at the highlight (0.2 = 20% brighter).
  highlight: number;
  // Darkening at the edge nearest the highlight, 0..1.
  rim: number;
  // Darkening at the edge away from the highlight, 0..1.
  shadow: number;
}

export interface BranchParams {
  count: number;
  // Where along the trunk branches begin, 0..1; they spread evenly from here to the top.
  startAt: number;
  // Length of the highest branch, share of H.
  length: number;
  // Length multiplier for the lowest branch, easing to 1 at the top.
  lowLength: number;
  // Upward angle a branch leaves the trunk at, radians.
  rise: number;
  // How far the lowest branch turns toward the ground by its tip, radians; eases to 0 at the top. Negative lifts.
  droop: number;
  // Seeded bend per segment, radians, so branches are crooked instead of clean arcs.
  kink: number;
  // Per-branch spread on length, rise and droop, 0..1.
  variation: number;
  // Root width as a share of the trunk width where it attaches.
  width: number;
  // How far each branch may drift from its even slot, 0..1 of the slot.
  jitter: number;
}

// Branches reaching toward the viewer, one between each pair of side branches.
// Grown like a side branch at that height (same length, rise and sag), then foreshortened:
// the sideways part is squeezed by the reach while the vertical part is kept.
export interface FrontBranchParams {
  // Lowest seeded reach, 0..1; each branch rolls between this and 1. It squeezes only the sideways extent.
  minReach: number;
  // Chance a branch follows the tree's preferred side, 0..1; 0.5 is a coin flip per branch.
  sideBias: number;
  // Angle below horizontal, radians.
  angle: number;
  // Extra bow on top of the side-branch shape, radians; the branch starts tilted up by half of it.
  arch: number;
  // Share of the side branches' droop this branch inherits at its height; 0 ignores it, 1 matches its neighbours.
  sag: number;
  // Extra bend for the lowest reach, radians, front-loaded so the branch turns early and hangs. Negative lifts.
  droop: number;
  // Points along each front branch, regardless of its length.
  stops: number;
  // Seeded turn per stop, radians.
  kink: number;
  // Seeded sideways shove per stop, share of the smaller of root width and step length.
  jag: number;
  // Root width as a share of the trunk width where it attaches.
  width: number;
  // How far the root sits from the trunk's center toward the branch's side, share of the trunk's half width.
  rootOffset: number;
  // Peak width as a multiple of the root width.
  swell: number;
  // Where along the branch the swell peaks, 0..1.
  swellAt: number;
  // Depth of the rounded root end at the lowest reach, share of the root width; longer reaches ease to 30% of it.
  rootRound: number;
  // Where along the branch the gradient reaches the front color, 0..1; past it the color holds.
  lightAt: number;
  // Brightness boost on the root color over the trunk behind it (0.15 = 15% brighter).
  rootLight: number;
  // Round shading across each front branch from the scene light: a light sheen on the side facing it,
  // a shadow on the side away from it, as overlay strengths 0..1.
  shine: number;
  shade: number;
  // Which edge of each front branch carries its snow strip.
  snowEdge: "left" | "right" | "up";
}

export interface SideBranch {
  spine: SpinePoint[];
  side: "left" | "right";
}

export interface FrontBranch {
  spine: SpinePoint[];
  rootRound: number;
  // Length before foreshortening, share of H.
  length: number;
}

// Leaf clusters along each branch, each a large rounded triangle standing for a mass of leaves.
// Two sets: one sitting above the branch and drawn over it, one below it and drawn behind it.
// Cluster size is its own setting, not tied to branch length; neighbours are free to overlap.
export interface LeafParams {
  // Clusters per set on each side branch.
  count: number;
  // Clusters per set on each front branch.
  frontCount: number;
  // Where along the branch clusters begin, 0..1; they spread evenly from here to the tip.
  from: number;
  // How far each cluster may drift from its even slot, 0..1 of the slot.
  jitter: number;
  // Cluster size, share of H.
  size: number;
  // Size loss toward the tip, 0..1; 0.4 makes tip clusters 40% smaller than root ones.
  taper: number;
  // Per-cluster size spread, 0..1.
  sizeJitter: number;
  // How wide the base corners open from the apex, radians; larger is a squatter, fuller cluster.
  spread: number;
  // How far clusters turn from pointing away from the branch toward straight up (above) or down (below), 0..1.
  upright: number;
  // Distance of the cluster's center above or below the branch, share of its size.
  offset: number;
  // Per-cluster spread on that distance, 0..1, so clusters don't line up along the branch.
  offsetJitter: number;
  // Seeded spin per cluster, radians.
  tilt: number;
  // How far each corner may stray from a clean triangle, 0..1.
  shape: number;
  // Corner roundness range per leaf, 0..1.
  roundMin: number;
  roundMax: number;
  // How much darker leaves are at the branch root, 0..1; eases to the body color at the tip.
  rootShade: number;
  // Brightness boost for leaves on front branches (0.15 = 15% brighter).
  frontLight: number;
}

export interface Leaf {
  corners: Pt[];
  round: number;
  // Position along its branch, 0 at the root.
  u: number;
}

export interface BranchLeaves {
  above: Leaf[];
  below: Leaf[];
}

// Snow caps on the leaf clusters: the top of each cluster, after its rotation, down to a level snow line.
export interface SnowParams {
  // Where the snow line sits, share of the cluster's height from its top.
  depth: number;
  // Per-cluster spread on that depth, 0..1.
  depthJitter: number;
  // Tilt of the snow line, radians; positive runs lower toward the right. Same on every cluster.
  angle: number;
  // Per-cluster spread on that tilt, radians.
  angleJitter: number;
  // How far the snow line bows downward in the middle, share of the cluster's height.
  sag: number;
  // How far the cap extends past its cluster, as a scale-up around the cluster's center (0.1 = 10% larger).
  overhang: number;
  // Corner rounding of the whole cap, 0..1; 1 rounds every corner fully.
  round: number;
  // How far the shaded fold leans toward the leaf color, 0..1; 0 hides it.
  fold: number;
  // Softness of the fold, share of H; it stays inside the cap.
  foldBlur: number;
  // Fold radius, share of the cap's width; it sits at the cap's lower left.
  foldSize: number;
}

// Snow lying along the wood: on the top edge of side branches and the right edge of front branches.
export interface BranchSnowParams {
  // Peak depth of the strip beyond the wood's edge, share of the branch width there.
  thickness: number;
  // How far the strip sinks into the wood, share of the half width, so no gap shows.
  seat: number;
  // Stretch of the branch it covers, 0..1 from the root; it thins out toward both ends.
  from: number;
  to: number;
  // How much the depth swells and thins along the branch, 0..1.
  uneven: number;
  // Rounded lobes along the strip's lower edge, hanging onto the wood.
  lumps: number;
  // How far the lobes hang into the wood, share of the half width.
  lumpDepth: number;
}

export interface LoneTreeVariant {
  trunk: TrunkParams;
  branches: BranchParams;
  front: FrontBranchParams;
  leaves: LeafParams;
  snow: SnowParams;
  branchSnow: BranchSnowParams;
  // Drifts banked against the trunk from the ground up; one, or a list with one per side.
  trunkSnow: TrunkSnowParams | readonly TrunkSnowParams[];
  // Light-driven shading of every piece of snow on the tree, the same treatment ground layers get.
  // Omit it for simpler, flat snow, e.g. on far trees.
  snowShading?: SnowShadingParams;
  // Extra snow strips clinging to the trunk higher up, each on one side; they swell in the middle and thin at both ends.
  trunkPatches?: readonly TrunkPatchParams[];
  occlusion: TreeOcclusionParams;
}

export interface SnowShadingParams {
  // Shadow wrapping the side of each snow cap away from the light, like ground layer `shadowStrength`, 0..1.
  strength: number;
  // The same shadow on the snow lying on the wood (trunk and branch snow). Long thin strips fall mostly on the
  // shadow side, so they need much less.
  woodStrength: number;
  // Light rim along the edge facing the light, like ground layer `plump`; 0 turns it off.
  plump: number;
}

// `center` sits on the trunk's face instead of an edge, `thickness` of the trunk's width wide.
export interface TrunkPatchParams extends BranchSnowParams {
  edge: "left" | "right" | "center";
  // How full the ends stay, 0..1: 0 tapers to points, 1 keeps nearly full width and rounds off at the very ends.
  fullness?: number;
}

// A shadow lying on the ground around the trunk: a flat elliptical ring, empty in the middle, darkest in a band
// and fading out toward its outer edge, so it reads as the ground plane in perspective.
export interface TreeOcclusionParams {
  // Half-width of the ellipse, share of H.
  width: number;
  // Height of the ellipse relative to its width; small values flatten it onto the ground.
  flatness: number;
  // Radii, 0..1 from the center to the rim, in order: clear inside `inner`, fading in until `peak`,
  // full darkness from `peak` to `shadow`, fading out until `outer`, clear beyond it.
  // The closer each pair, the crisper that edge.
  inner: number;
  peak: number;
  shadow: number;
  outer: number;
  // Irregularity of the outer fade, as a share of its radius; 0 keeps a clean ellipse.
  edgeJitter: number;
  // Number of broad bumps around the outer edge; a finer ripple is layered on top.
  edgeLobes: number;
  // Darkness at the peak, 0..1.
  strength: number;
  // How far below the ground line the ellipse is centered, share of H.
  drop: number;
  // Sideways shift of the ellipse from the trunk's foot, in trunk widths at the ground; negative moves it left.
  offset: number;
  // Side-to-side darkness, -1..1: positive keeps the left side full and fades the right toward clear by that much;
  // negative does the opposite; 0 is even all around.
  lean: number;
  // Direction of that fade, radians: 0 runs left to right, positive turns it clockwise, so π/2 runs top to bottom.
  leanAngle: number;
}

// Snow banked against the trunk's right side, thickest at the ground and thinning on the way up to `to`.
// The shared settings work like branch snow, scaled to the trunk's width; `from` is ignored, it always starts at the ground.
// Its `seat` is the depth into the bark at the ground line, easing to `seatTop` at the top of the strip.
export interface TrunkSnowParams extends BranchSnowParams {
  // Which side of the trunk it banks against. Default right.
  edge?: "left" | "right";
  // Depth into the bark at the top of the strip, share of the half width.
  seatTop: number;
  // How quickly it thins going up; 1 is a straight taper, higher keeps it heavy near the ground and thin above.
  taper: number;
  // Height over which its color blends from the ground snow up into the tree snow, share of H.
  groundFade: number;
  // Radius of the soft fade-out at its outer foot, share of H, centered where it meets the ground away from the trunk.
  baseFade: number;
  // How far its foot reaches below the trunk's rounded base, in trunk widths at the ground.
  footDepth: number;
  // How round the foot's end is, 0..1: 0 keeps a squared-off bottom, 1 closes it in a full quarter-circle curve.
  footRound: number;
}

const SPINE_SEGMENTS = 8;
const BRANCH_SEGMENTS = 8;
const BRANCH_TIP_K = 0.3;

export function buildSpine(trunk: TrunkParams, seed: number): SpinePoint[] {
  const points: SpinePoint[] = [];
  const bendAt = Math.min(0.95, Math.max(0.05, trunk.bendAt));

  for (let i = 0; i <= SPINE_SEGMENTS; i++) {
    const t = i / SPINE_SEGMENTS;
    const along = t * trunk.height;

    const bowT = t < bendAt ? (t / bendAt) * 0.5 : 0.5 + ((t - bendAt) / (1 - bendAt)) * 0.5;
    const bow = trunk.bend * Math.sin(Math.PI * bowT);
    const wobble = i === 0 ? 0 : trunk.wobble * (seeded01(seed, `trunk-${i}`) - 0.5) * 2;

    points.push({
      x: Math.sin(trunk.lean) * along + bow + wobble,
      y: -Math.cos(trunk.lean) * along,
      w: trunk.baseWidth + (trunk.topWidth - trunk.baseWidth) * t + trunk.flare * Math.pow(1 - t, 4),
    });
  }

  return points;
}

// Limits a branch heading to its own side, between straight down and straight up, so it never curls back over the trunk.
function keepOutward(angle: number, side: number) {
  const half = Math.PI / 2;
  return side > 0
    ? Math.min(half, Math.max(-half, angle))
    : Math.min(Math.PI + half, Math.max(half, angle));
}

// Position, width and unit direction at a fraction t (0..1) along a spine.
export function sampleSpine(spine: readonly SpinePoint[], t: number) {
  const last = spine.length - 1;
  const f = Math.min(1, Math.max(0, t)) * last;
  const i0 = Math.min(last - 1, Math.floor(f));
  const k = f - i0;
  const a = spine[i0];
  const b = spine[i0 + 1];
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len = Math.hypot(dx, dy) || 1;
  return {
    x: a.x + dx * k,
    y: a.y + dy * k,
    w: a.w + (b.w - a.w) * k,
    dirX: dx / len,
    dirY: dy / len,
  };
}

// Where each side branch attaches along the trunk, 0..1: even slots above `startAt` plus seeded drift.
function branchSlots(params: BranchParams, seed: number): number[] {
  const count = Math.max(0, Math.round(params.count));
  const startAt = Math.min(1, Math.max(0, params.startAt));
  const slot = count > 0 ? (1 - startAt) / count : 0;
  return Array.from({ length: count }, (_, i) => {
    const drift = (seeded01(seed, `branch-${i}-t`) - 0.5) * params.jitter * slot;
    return Math.min(1, Math.max(startAt, startAt + slot * (i + 0.5) + drift));
  });
}

// Branches perpendicular to the trunk, spread evenly above `startAt`, alternating sides.
export function buildBranches(spine: readonly SpinePoint[], params: BranchParams, seed: number): SideBranch[] {
  const slots = branchSlots(params, seed);
  if (slots.length === 0 || spine.length < 2) return [];

  const startAt = Math.min(1, Math.max(0, params.startAt));
  const firstSide = seeded01(seed, "branch-side") < 0.5 ? -1 : 1;
  const branches: SideBranch[] = [];

  for (let i = 0; i < slots.length; i++) {
    const t = slots[i];
    const at = sampleSpine(spine, t);
    const side = i % 2 === 0 ? firstSide : -firstSide;
    const rootW = at.w * params.width;
    const vary = (key: string) => 1 + (seeded01(seed, `branch-${i}-${key}`) - 0.5) * 2 * params.variation;

    const low = startAt < 1 ? 1 - (t - startAt) / (1 - startAt) : 0;
    const length = params.length * (1 + (params.lowLength - 1) * low) * vary("length");
    const droop = params.droop * low * vary("droop");
    const step = length / BRANCH_SEGMENTS;

    let angle = Math.atan2(at.dirX * side, -at.dirY * side);
    if (side < 0 && angle < 0) angle += Math.PI * 2;
    angle -= side * params.rise * vary("rise");
    let x = at.x;
    let y = at.y;
    const branch: SpinePoint[] = [{ x, y, w: rootW }];

    for (let s = 1; s <= BRANCH_SEGMENTS; s++) {
      const u = (s - 0.5) / BRANCH_SEGMENTS;
      angle += side * droop * u * (2 / BRANCH_SEGMENTS);
      angle += (seeded01(seed, `branch-${i}-kink-${s}`) - 0.5) * 2 * params.kink;
      angle = keepOutward(angle, side);
      x += Math.cos(angle) * step;
      y += Math.sin(angle) * step;
      branch.push({ x, y, w: rootW + (rootW * BRANCH_TIP_K - rootW) * (s / BRANCH_SEGMENTS) });
    }
    branches.push({ spine: branch, side: side > 0 ? "right" : "left" });
  }

  return branches;
}

// One front branch midway between each pair of side branches.
export function buildFrontBranches(
  spine: readonly SpinePoint[],
  branches: BranchParams,
  front: FrontBranchParams,
  seed: number
): FrontBranch[] {
  const slots = branchSlots(branches, seed);
  if (slots.length < 2 || spine.length < 2) return [];

  const treeSide = seeded01(seed, "front-side") < 0.5 ? -1 : 1;
  const minReach = Math.min(1, Math.max(0, front.minReach));
  const startAt = Math.min(1, Math.max(0, branches.startAt));
  const swellAt = Math.min(0.95, Math.max(0.05, front.swellAt));
  const result: FrontBranch[] = [];

  for (let p = 0; p + 1 < slots.length; p += 2) {
    const t = (slots[p] + slots[p + 1]) / 2;
    const at = sampleSpine(spine, t);
    const vary = (key: string) => 1 + (seeded01(seed, `front-${p}-${key}`) - 0.5) * 2 * branches.variation;
    const side = seeded01(seed, `front-${p}-side`) < front.sideBias ? treeSide : -treeSide;
    const reach = minReach + (1 - minReach) * seeded01(seed, `front-${p}-reach`);
    const shortness = minReach < 1 ? (1 - reach) / (1 - minReach) : 0;

    const low = startAt < 1 ? 1 - (t - startAt) / (1 - startAt) : 0;
    const length = branches.length * (1 + (branches.lowLength - 1) * low) * vary("length");
    const rootW = at.w * front.width;
    const stops = Math.max(2, Math.round(front.stops));
    const step = length / stops;
    const jagUnit = Math.min(rootW, step);

    const outX = -at.dirY * side;
    const outY = at.dirX * side;
    const arch = front.arch * vary("arch");
    const sag = branches.droop * front.sag * low * vary("droop");
    const fall = front.droop * shortness;
    let angle = Math.atan2(outY, outX);
    if (side < 0 && angle < 0) angle += Math.PI * 2;
    angle += side * (front.angle * vary("angle") - branches.rise * vary("rise") - arch / 2);
    const offset = (at.w / 2) * front.rootOffset;
    const rootX = at.x + outX * offset;
    const rootY = at.y + outY * offset;
    let dx = 0;
    let dy = 0;
    let prevX = rootX;
    let prevY = rootY;
    const branch: SpinePoint[] = [{ x: rootX, y: rootY, w: rootW }];

    for (let s = 1; s <= stops; s++) {
      const u = s / stops;
      const mid = (s - 0.5) / stops;
      angle += side * (arch / stops + sag * mid * (2 / stops) + fall * (1 - mid) * (2 / stops));
      angle += (seeded01(seed, `front-${p}-kink-${s}`) - 0.5) * 2 * front.kink;
      angle = keepOutward(angle, side);
      dx += Math.cos(angle) * step;
      dy += Math.sin(angle) * step;

      const across = dx * outX + dy * outY;
      const along = dx * at.dirX + dy * at.dirY;
      const cx = rootX + outX * across * reach + at.dirX * along;
      const cy = rootY + outY * across * reach + at.dirY * along;

      const hx = cx - prevX;
      const hy = cy - prevY;
      const hl = Math.hypot(hx, hy) || 1;
      prevX = cx;
      prevY = cy;

      const k = u <= swellAt
        ? 1 + (front.swell - 1) * Math.sin((u / swellAt) * (Math.PI / 2))
        : front.swell + (BRANCH_TIP_K - front.swell) * ((u - swellAt) / (1 - swellAt));
      const shove = (seeded01(seed, `front-${p}-jag-${s}`) - 0.5) * 2 * front.jag * jagUnit;
      branch.push({ x: cx - (hy / hl) * shove, y: cy + (hx / hl) * shove, w: rootW * k });
    }
    result.push({ spine: branch, rootRound: front.rootRound * (0.3 + 0.7 * shortness), length });
  }

  return result;
}

// Two sets of leaf clusters spread along a branch: one above it, one below it.
// `key` keeps each branch's seeded choices separate.
export function buildLeaves(
  branch: readonly SpinePoint[],
  params: LeafParams,
  count: number,
  seed: number,
  key: string
): BranchLeaves {
  const n = Math.max(0, Math.round(count));
  if (n === 0 || branch.length < 2) return { above: [], below: [] };

  const from = Math.min(0.95, Math.max(0, params.from));
  const slot = (1 - from) / n;
  const makeSet = (set: "above" | "below") => {
    const leaves: Leaf[] = [];
    for (let i = 0; i < n; i++) {
      const r = (name: string) => seeded01(seed, `leaf-${key}-${set}-${i}-${name}`);
      const capsTip = set === "above" && i === n - 1;
      const u = capsTip ? 1 : Math.min(1, Math.max(from, from + slot * (i + 0.5) + (r("u") - 0.5) * params.jitter * slot));
      const at = sampleSpine(branch, u);

      let nx = -at.dirY;
      let ny = at.dirX;
      if ((set === "above") === ny > 0) {
        nx = -nx;
        ny = -ny;
      }

      const size = params.size * (1 - params.taper * u) * (1 + (r("size") - 0.5) * 2 * params.sizeJitter);
      const offset = capsTip ? 0 : params.offset * (1 + (r("offset") - 0.5) * 2 * params.offsetJitter);
      const cx = at.x + nx * size * offset;
      const cy = at.y + ny * size * offset;

      const up = set === "above" ? -1 : 1;
      const k = Math.min(1, Math.max(0, params.upright));
      const angle = Math.atan2(ny * (1 - k) + up * k, nx * (1 - k)) + (r("tilt") - 0.5) * 2 * params.tilt;

      const corners: Pt[] = [0, 1, 2].map((c) => {
        const base = c === 0 ? 0 : c === 1 ? params.spread : -params.spread;
        const reach = c === 0 ? 1 : 0.9;
        const a = angle + base + (r(`a${c}`) - 0.5) * 0.8 * params.shape;
        const d = size * reach * (1 + (r(`d${c}`) - 0.5) * 2 * params.shape);
        return { x: cx + Math.cos(a) * d, y: cy + Math.sin(a) * d };
      });

      const round = params.roundMin + (params.roundMax - params.roundMin) * r("round");
      leaves.push({ corners, round, u });
    }
    return leaves;
  };

  return { above: makeSet("above"), below: makeSet("below") };
}
