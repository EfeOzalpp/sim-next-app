import { mixRgb, rgbaCss, seeded01, type RGB, type SceneLightContext } from "../../modifiers/index";
import type { Bounds, Pt } from "../shared/geometry";
import { paintRim, shadeVolume } from "../surface-shading";
import { roundedPolygon, trunkOutline } from "./geometry";
import {
  buildBranches,
  buildFrontBranches,
  buildLeaves,
  buildSpine,
  sampleSpine,
  type Leaf,
  type LoneTreeVariant,
  type SpinePoint,
  type TreeOcclusionParams,
  type TrunkSnowParams,
} from "./skeleton";
import { LONE_TREE_VARIANTS, type LoneTreeVariantName } from "./skeleton-variants";
import { edgeSnowStrip, snowCap, trunkSnow } from "./snow-caps";
import type { LoneTreeColors } from "./types";

// How strongly the scene light is taken to come from above, against its sideways pull, for limb shading.
const LIGHT_FROM_ABOVE = 0.6;

// The scene light in the tree's own pixels, with the trunk's foot at the origin, plus how high it stands
// over the horizon (0..1), which can't be read from local coordinates.
export interface TreeLight {
  ctx: SceneLightContext;
  elevation: number;
}

// x, y: ground contact in pixels. H: tree height in pixels.
// Layers, back to front: side branches top to bottom (leaves below, then wood), the trunk,
// side-branch leaves above top to bottom, then front branches top to bottom (leaves below, wood, leaves above).
export function drawLoneTree(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  H: number,
  colors: LoneTreeColors,
  variant: LoneTreeVariantName,
  seed: number,
  // Where the scene light is, -1 fully to the left to 1 fully to the right; null keeps the variant's own setting.
  lightSide: number | null = null,
  // The scene light for snow shading; without it the snow stays flat.
  light: TreeLight | null = null
) {
  const v: LoneTreeVariant = LONE_TREE_VARIANTS[variant];
  const spine = buildSpine(v.trunk, seed);
  const trunk = trunkOutline(spine, v.trunk.baseRound);
  if (!trunk.length) return;

  const topFirst = <T extends { root: Pt }>(list: T[]) => list.sort((a, b) => a.root.y - b.root.y);

  const branches = topFirst(
    buildBranches(spine, v.branches, seed).map((b, i) => ({
      outline: trunkOutline(b.spine),
      side: b.side,
      root: b.spine[0],
      key: `s${i}`,
      snow: edgeSnowStrip(b.spine, "up", v.branchSnow, seed, `s${i}`),
      leaves: buildLeaves(b.spine, v.leaves, v.leaves.count, seed, `s${i}`),
    }))
  );
  const front = topFirst(
    buildFrontBranches(spine, v.branches, v.front, seed).map((b, i) => ({
      outline: trunkOutline(b.spine, b.rootRound),
      spine: b.spine,
      root: b.spine[0],
      tip: b.spine[b.spine.length - 1],
      key: `f${i}`,
      snow: edgeSnowStrip(b.spine, v.front.snowEdge, v.branchSnow, seed, `f${i}`),
      leaves: buildLeaves(b.spine, v.leaves, v.leaves.frontCount, seed, `f${i}`),
    }))
  );

  const reach = Math.abs(v.trunk.highlightAt - 0.5);
  const lightAt = Math.min(0.95, Math.max(0.05, lightSide === null ? v.trunk.highlightAt : 0.5 + reach * lightSide));
  const toward = lightSide === null ? (v.trunk.highlightAt <= 0.5 ? -1 : 1) : lightSide;
  const leftDark = v.trunk.rim + (v.trunk.shadow - v.trunk.rim) * (toward + 1) / 2;
  const rightDark = v.trunk.shadow + (v.trunk.rim - v.trunk.shadow) * (toward + 1) / 2;
  const rimColor = darken(colors.trunk, leftDark);
  const litColor = brighten(colors.trunk, v.trunk.highlight);
  const shadowColor = darken(colors.trunk, rightDark);
  const acrossColor = (a: number) =>
    a <= lightAt ? mixRgb(rimColor, litColor, a / lightAt) : mixRgb(litColor, shadowColor, (a - lightAt) / (1 - lightAt));
  const topY = spine[spine.length - 1].y;
  const trunkAt = (p: Pt) => {
    const at = sampleSpine(spine, topY < 0 ? p.y / topY : 0);
    const across = ((p.x - at.x) * -at.dirY + (p.y - at.y) * at.dirX) / Math.max(1e-6, at.w);
    return acrossColor(Math.min(1, Math.max(0, 0.5 + across)));
  };
  const sideColor = { left: colors.leftBranch, right: colors.rightBranch };

  const snowShadow = colors.snowShadow ?? colors.occlusion;
  const snowPlump = v.snowShading?.plump ?? 0;
  // Ground-layer shading on one piece of snow: a volume shadow away from the light and a lit rim facing it,
  // both kept inside the piece. `strength` is the shadow for this kind of piece.
  const shadeSnow = (target: CanvasRenderingContext2D, pts: readonly Pt[], snowShadeStrength: number) => {
    if (!light || !colors.snow || !snowShadow || pts.length < 3 || (snowShadeStrength <= 0 && snowPlump <= 0)) return;
    const path = new Path2D();
    traceShape(path, pts, H);
    const b: Bounds = { left: Infinity, right: -Infinity, top: Infinity, bottom: -Infinity };
    for (const p of pts) {
      b.left = Math.min(b.left, p.x * H);
      b.right = Math.max(b.right, p.x * H);
      b.top = Math.min(b.top, p.y * H);
      b.bottom = Math.max(b.bottom, p.y * H);
    }
    target.save();
    target.clip(path);
    if (snowShadeStrength > 0) shadeVolume(target, b, light.ctx, 0, snowShadow, Math.min(1, snowShadeStrength), light.elevation);
    if (snowPlump > 0) paintRim(target, path, b, light.ctx, colors.snow, snowPlump);
    target.restore();
  };

  const leafBase = colors.body;
  const frontLeafBase = brighten(colors.body, v.leaves.frontLight);
  const drawLeaves = (leaves: readonly Leaf[], base: RGB, snowKey?: string) => {
    const shaded = darken(base, v.leaves.rootShade);
    leaves.forEach((leaf, i) => {
      const color = mixRgb(shaded, base, leaf.u);
      const outline = roundedPolygon(leaf.corners, leaf.round);
      ctx.fillStyle = rgbaCss(color, 1);
      ctx.beginPath();
      traceShape(ctx, outline, H);
      ctx.fill();

      if (!snowKey || !colors.snow) return;
      const cap = snowCap(outline, v.snow, seed, `${snowKey}-${i}`);
      if (!cap) return;
      ctx.save();
      ctx.fillStyle = rgbaCss(colors.snow, 1);
      ctx.beginPath();
      traceShape(ctx, cap.cap, H);
      ctx.fill();
      if (v.snow.fold > 0) {
        ctx.beginPath();
        traceShape(ctx, cap.cap, H);
        ctx.clip();
        const blur = v.snow.foldBlur * H * Math.hypot(ctx.getTransform().a, ctx.getTransform().b);
        if (blur > 0) ctx.filter = `blur(${blur.toFixed(2)}px)`;
        ctx.fillStyle = rgbaCss(mixRgb(colors.snow, color, v.snow.fold), 1);
        ctx.beginPath();
        ctx.arc(cap.fold.x * H, cap.fold.y * H, cap.fold.radius * H, 0, Math.PI * 2);
        ctx.fill();
        ctx.filter = "none";
      }
      ctx.restore();
      shadeSnow(ctx, cap.cap, v.snowShading?.strength ?? 0);
    });
  };

  const drawWoodSnow = (strip: readonly Pt[] | null) => {
    if (!strip || !colors.snow) return;
    ctx.fillStyle = rgbaCss(colors.snow, 1);
    ctx.beginPath();
    traceShape(ctx, strip, H);
    ctx.fill();
    shadeSnow(ctx, strip, v.snowShading?.woodStrength ?? 0);
  };

  ctx.save();
  ctx.translate(x, y);

  if (colors.occlusion) paintFootOcclusion(ctx, spine[0], H, colors.occlusion, v.occlusion, seed);

  for (const b of branches) {
    drawLeaves(b.leaves.below, leafBase, `${b.key}-below`);
    ctx.fillStyle = rgbaCss(sideColor[b.side] ?? colors.trunk, 1);
    ctx.beginPath();
    traceShape(ctx, b.outline, H);
    ctx.fill();
    drawWoodSnow(b.snow);
  }

  ctx.save();
  ctx.beginPath();
  traceShape(ctx, trunk, H);
  ctx.clip();
  for (let i = 0; i + 1 < spine.length; i++) {
    const a = spine[i];
    const b = spine[i + 1];
    const len = Math.hypot(b.x - a.x, b.y - a.y) || 1;
    const dx = (b.x - a.x) / len;
    const dy = (b.y - a.y) / len;
    const nx = -dy;
    const ny = dx;
    const w = Math.max(a.w, b.w);
    const back = i === 0 ? w : len * 0.1;
    const ahead = i + 2 === spine.length ? w : len * 0.1;
    const mx = (a.x + b.x) / 2;
    const my = (a.y + b.y) / 2;
    const g = ctx.createLinearGradient((mx - nx * w * 0.5) * H, (my - ny * w * 0.5) * H, (mx + nx * w * 0.5) * H, (my + ny * w * 0.5) * H);
    g.addColorStop(0, rgbaCss(rimColor, 1));
    g.addColorStop(lightAt, rgbaCss(litColor, 1));
    g.addColorStop(1, rgbaCss(shadowColor, 1));
    ctx.fillStyle = g;
    ctx.beginPath();
    traceShape(ctx, [
      { x: a.x - dx * back - nx * w, y: a.y - dy * back - ny * w },
      { x: b.x + dx * ahead - nx * w, y: b.y + dy * ahead - ny * w },
      { x: b.x + dx * ahead + nx * w, y: b.y + dy * ahead + ny * w },
      { x: a.x - dx * back + nx * w, y: a.y - dy * back + ny * w },
    ], H);
    ctx.fill();
  }
  ctx.restore();
  (v.trunkPatches ?? []).forEach((patch, i) => {
    const power = 1 - 0.85 * Math.min(1, Math.max(0, patch.fullness ?? 0));
    const shape = (t: number) => Math.pow(Math.sin(Math.PI * t), power);
    drawWoodSnow(edgeSnowStrip(spine, patch.edge, patch, seed, `trunk-patch-${i}`, shape));
  });
  const drifts = Array.isArray(v.trunkSnow) ? v.trunkSnow : [v.trunkSnow as TrunkSnowParams];
  drifts.forEach((drift, i) => {
    const banked = trunkSnow(spine, drift, v.trunk.baseRound, seed, i === 0 ? "trunk" : `trunk-${i}`);
    if (!banked || !colors.snow) return;
    const base = spine[0];
    const side = drift.edge === "left" ? -1 : 1;
    paintTrunkSnow(ctx, banked, H, colors.snowGround ?? colors.snow, colors.snow, drift.groundFade, {
      x: base.x + side * base.w * (0.5 + drift.thickness),
      y: base.y,
      radius: drift.baseFade,
    }, (off) => shadeSnow(off, banked, v.snowShading?.woodStrength ?? 0));
  });

  for (const b of branches) drawLeaves(b.leaves.above, leafBase, b.key);

  for (const b of front) {
    drawLeaves(b.leaves.below, frontLeafBase, `${b.key}-below`);
    const g = ctx.createLinearGradient(b.root.x * H, b.root.y * H, b.tip.x * H, b.tip.y * H);
    g.addColorStop(0, rgbaCss(brighten(trunkAt(b.root), v.front.rootLight), 1));
    g.addColorStop(Math.min(1, Math.max(0.05, v.front.lightAt)), rgbaCss(colors.front, 1));
    ctx.fillStyle = g;
    ctx.beginPath();
    traceShape(ctx, b.outline, H);
    ctx.fill();
    shadeAcross(ctx, b.outline, b.spine, H, lightSide ?? (toward < 0 ? -1 : 1), v.front.shine, v.front.shade);
    drawWoodSnow(b.snow);
    drawLeaves(b.leaves.above, frontLeafBase, b.key);
  }

  ctx.restore();
}

// Round shading over a limb already painted: per spine segment, a gradient across its width with a light
// sheen on the side facing the light and a shadow on the far side, clipped to the limb's outline.
// The light is taken as coming from `lightSide` horizontally and from above.
function shadeAcross(
  ctx: CanvasRenderingContext2D,
  outline: readonly Pt[],
  spine: readonly SpinePoint[],
  H: number,
  lightSide: number,
  shine: number,
  shade: number
) {
  if (spine.length < 2 || (shine <= 0 && shade <= 0)) return;
  const lx = lightSide;
  const ly = -LIGHT_FROM_ABOVE;
  const ll = Math.hypot(lx, ly) || 1;

  ctx.save();
  ctx.beginPath();
  traceShape(ctx, outline, H);
  ctx.clip();
  for (let i = 0; i + 1 < spine.length; i++) {
    const a = spine[i];
    const b = spine[i + 1];
    const len = Math.hypot(b.x - a.x, b.y - a.y) || 1;
    const dx = (b.x - a.x) / len;
    const dy = (b.y - a.y) / len;
    const nx = -dy;
    const ny = dx;
    const facing = (nx * lx + ny * ly) / ll;
    const k = Math.min(1, Math.abs(facing) * 1.5);
    const w = Math.max(a.w, b.w) * 1.3;
    const back = i === 0 ? w : len * 0.15;
    const ahead = i + 2 === spine.length ? w : len * 0.15;
    const mx = (a.x + b.x) / 2;
    const my = (a.y + b.y) / 2;
    const g = ctx.createLinearGradient((mx - nx * w * 0.5) * H, (my - ny * w * 0.5) * H, (mx + nx * w * 0.5) * H, (my + ny * w * 0.5) * H);
    const lit = `rgba(255,255,255,${(shine * k).toFixed(3)})`;
    const dark = `rgba(0,0,0,${(shade * k).toFixed(3)})`;
    g.addColorStop(0, facing >= 0 ? dark : lit);
    g.addColorStop(0.5, "rgba(0,0,0,0)");
    g.addColorStop(1, facing >= 0 ? lit : dark);
    ctx.fillStyle = g;
    ctx.beginPath();
    traceShape(ctx, [
      { x: a.x - dx * back - nx * w, y: a.y - dy * back - ny * w },
      { x: b.x + dx * ahead - nx * w, y: b.y + dy * ahead - ny * w },
      { x: b.x + dx * ahead + nx * w, y: b.y + dy * ahead + ny * w },
      { x: a.x - dx * back + nx * w, y: a.y - dy * back + ny * w },
    ], H);
    ctx.fill();
  }
  ctx.restore();
}

// The trunk snow, blending from the ground snow color at the ground line up into the tree snow, with its outer
// foot faded out around `fade` so it dissolves into the ground instead of ending in an edge. Painted offscreen
// first, since the fade must only thin the snow, not the bark beneath it. Shapes are in tree units; H scales them.
function paintTrunkSnow(
  ctx: CanvasRenderingContext2D,
  strip: readonly Pt[],
  H: number,
  groundColor: RGB,
  snowColor: RGB,
  groundFade: number,
  fade: { x: number; y: number; radius: number },
  // Extra painting on the snow before its foot is faded, in the same coordinates as `strip`.
  shade?: (off: CanvasRenderingContext2D) => void
) {
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (const p of strip) {
    minX = Math.min(minX, p.x * H);
    minY = Math.min(minY, p.y * H);
    maxX = Math.max(maxX, p.x * H);
    maxY = Math.max(maxY, p.y * H);
  }
  const t = ctx.getTransform();
  const s = Math.hypot(t.a, t.b) || 1;
  const w = Math.ceil((maxX - minX) * s) + 2;
  const h = Math.ceil((maxY - minY) * s) + 2;
  if (w <= 2 || h <= 2 || typeof document === "undefined") return;

  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const off = canvas.getContext("2d");
  if (!off) return;
  off.setTransform(s, 0, 0, s, -minX * s + 1, -minY * s + 1);

  const color = off.createLinearGradient(0, 0, 0, -Math.max(1e-4, groundFade) * H);
  color.addColorStop(0, rgbaCss(groundColor, 1));
  color.addColorStop(1, rgbaCss(snowColor, 1));
  off.fillStyle = color;
  off.beginPath();
  traceShape(off, strip, H);
  off.fill();
  shade?.(off);

  if (fade.radius > 0) {
    const mask = off.createRadialGradient(fade.x * H, fade.y * H, 0, fade.x * H, fade.y * H, fade.radius * H);
    mask.addColorStop(0, "rgba(0,0,0,0)");
    mask.addColorStop(1, "rgba(0,0,0,1)");
    off.globalCompositeOperation = "destination-in";
    off.fillStyle = mask;
    off.fillRect(minX - 1, minY - 1, maxX - minX + 2, maxY - minY + 2);
  }

  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.drawImage(canvas, t.a * minX + t.c * minY + t.e - 1, t.b * minX + t.d * minY + t.f - 1);
  ctx.restore();
}

// A flat elliptical ring of shadow on the ground around the trunk's foot: clear in the middle, fading in to full
// darkness between `peak` and `shadow`, fading out by `outer`, and darker on one side by `lean`. Painted offscreen so
// the side fade and the edge only thin the ring. With `edgeJitter`, the outer fade follows a wobbly seeded outline
// instead of a perfect ellipse, softened by the `shadow`..`outer` gap.
// Drawn before the trunk, onto whatever is behind it. `base` is the trunk's ground point.
function paintFootOcclusion(
  ctx: CanvasRenderingContext2D,
  base: SpinePoint,
  H: number,
  color: RGB,
  params: TreeOcclusionParams,
  seed: number
) {
  if (params.width <= 0 || params.strength <= 0 || params.flatness <= 0 || typeof document === "undefined") return;
  const inner = Math.min(0.96, Math.max(0, params.inner));
  const peak = Math.min(0.97, Math.max(inner + 0.005, params.peak));
  const shadow = Math.min(0.98, Math.max(peak, params.shadow));
  const outer = Math.min(1, Math.max(shadow + 0.005, params.outer));
  const alpha = Math.min(1, params.strength);
  const lean = Math.min(1, Math.max(-1, params.lean));

  const rx = params.width * H;
  const ry = params.width * params.flatness * H;
  const cx = (base.x + params.offset * base.w) * H;
  const cy = (base.y + params.drop) * H;

  const t = ctx.getTransform();
  const s = Math.hypot(t.a, t.b) || 1;
  const w = Math.ceil(rx * 2 * s) + 2;
  const h = Math.ceil(ry * 2 * s) + 2;
  if (w <= 2 || h <= 2) return;

  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const off = canvas.getContext("2d");
  if (!off) return;

  const jitter = Math.max(0, params.edgeJitter);

  off.setTransform(s, 0, 0, s, w / 2, h / 2);
  off.save();
  off.scale(rx, ry);
  const ring = off.createRadialGradient(0, 0, 0, 0, 0, 1);
  ring.addColorStop(0, rgbaCss(color, 0));
  ring.addColorStop(inner, rgbaCss(color, 0));
  ring.addColorStop(peak, rgbaCss(color, alpha));
  if (jitter > 0) {
    ring.addColorStop(1, rgbaCss(color, alpha));
  } else {
    ring.addColorStop(shadow, rgbaCss(color, alpha));
    ring.addColorStop(outer, rgbaCss(color, 0));
    if (outer < 1) ring.addColorStop(1, rgbaCss(color, 0));
  }
  off.fillStyle = ring;
  off.beginPath();
  off.arc(0, 0, 1, 0, Math.PI * 2);
  off.fill();
  off.restore();

  if (jitter > 0) {
    const maskCanvas = document.createElement("canvas");
    maskCanvas.width = w;
    maskCanvas.height = h;
    const mask = maskCanvas.getContext("2d");
    if (mask) {
      const mid = (shadow + outer) / 2;
      const lobes = Math.max(1, Math.round(params.edgeLobes));
      const p1 = seeded01(seed, "occlusion-edge-1") * Math.PI * 2;
      const p2 = seeded01(seed, "occlusion-edge-2") * Math.PI * 2;
      const steps = 72;
      mask.setTransform(s, 0, 0, s, w / 2, h / 2);
      mask.filter = `blur(${(((outer - shadow) * rx * s) / 3).toFixed(2)}px)`;
      mask.fillStyle = "#000";
      mask.beginPath();
      for (let i = 0; i < steps; i++) {
        const a = (i / steps) * Math.PI * 2;
        const wobble = 0.6 * Math.sin(lobes * a + p1) + 0.4 * Math.sin((lobes * 2 + 1) * a + p2);
        const r = Math.min(1, mid * (1 + jitter * wobble));
        const px = Math.cos(a) * r * rx;
        const py = Math.sin(a) * r * ry;
        if (i === 0) mask.moveTo(px, py);
        else mask.lineTo(px, py);
      }
      mask.closePath();
      mask.fill();
      off.save();
      off.setTransform(1, 0, 0, 1, 0, 0);
      off.globalCompositeOperation = "destination-in";
      off.drawImage(maskCanvas, 0, 0);
      off.restore();
    }
  }

  if (lean !== 0) {
    const dx = Math.cos(params.leanAngle) * rx;
    const dy = Math.sin(params.leanAngle) * ry;
    const side = off.createLinearGradient(-dx, -dy, dx, dy);
    side.addColorStop(0, `rgba(0,0,0,${lean > 0 ? 1 : 1 + lean})`);
    side.addColorStop(1, `rgba(0,0,0,${lean > 0 ? 1 - lean : 1})`);
    off.globalCompositeOperation = "destination-in";
    off.fillStyle = side;
    off.fillRect(-rx - 1, -ry - 1, rx * 2 + 2, ry * 2 + 2);
  }

  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.drawImage(canvas, t.a * cx + t.c * cy + t.e - w / 2, t.b * cx + t.d * cy + t.f - h / 2);
  ctx.restore();
}

function brighten(c: RGB, boost: number): RGB {
  const k = 1 + Math.max(0, boost);
  return { r: Math.min(255, c.r * k), g: Math.min(255, c.g * k), b: Math.min(255, c.b * k) };
}

function darken(c: RGB, amount: number): RGB {
  const k = 1 - Math.min(1, Math.max(0, amount));
  return { r: c.r * k, g: c.g * k, b: c.b * k };
}

function traceShape(ctx: Pick<CanvasPath, "moveTo" | "lineTo" | "closePath">, pts: readonly Pt[], H: number) {
  if (!pts.length) return;
  ctx.moveTo(pts[0].x * H, pts[0].y * H);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x * H, pts[i].y * H);
  ctx.closePath();
}
