// src/scene-canvas/shapes/tree.ts
import {
  applyShapeMods,
  applySrgbExposureContrast,
  clamp01,
  fillRgb,
  finiteNumber,
  footprintToPx,
  mixRgb,
  paintDirectionalTriangleBands,
  pick,
  sampleDirectionalLightRect,
  seeded01,
  shapeColorForRenderPass,
  shouldDrawInRenderPass,
} from "../modifiers/index";
import type { RGB } from "../modifiers/index";
import type { ShapeCanvas, ShapeDrawOptions, ShapePalette, ShapeSeed } from "./types";
import { shapeIdentity, shapeLifecycle, shapePass, shapeProjection, shapeStyle } from "./options";

interface TreePalette extends ShapePalette {
  trunk: RGB;
  foliage: RGB[];
}

type TreeOptions = ShapeDrawOptions<TreePalette>;

// Tunables, as fractions of the footprint rect.
const TREE = {
  trunkW: 0.12,
  trunkH: 0.16,
  canopyW: 0.82,
  tiers: 3,
  tierH: 0.42,
  tierOverlap: 0.5,
  tierShrink: 0.78,
  windRot: 0.025,
  windHz: 0.35,
};

// Palettes.
const TREE_LIGHT_PALETTE: TreePalette = {
  trunk: { r: 110, g: 85, b: 60 },
  foliage: [
    { r: 70, g: 140, b: 85 },
    { r: 60, g: 128, b: 78 },
    { r: 88, g: 156, b: 96 },
  ],
};

const TREE_DARK_PALETTE: TreePalette = {
  trunk: { r: 60, g: 54, b: 46 },
  foliage: [
    { r: 44, g: 96, b: 104 },
    { r: 50, g: 92, b: 112 },
    { r: 48, g: 102, b: 96 },
  ],
};

export function drawTree(
  p: ShapeCanvas,
  _cx: number,
  _cy: number,
  _r: number,
  opts: TreeOptions = {}
): void {
  const projection = shapeProjection(opts);
  const style = shapeStyle(opts);
  const lifecycle = shapeLifecycle(opts);
  const identity = shapeIdentity(opts);
  const pass = shapePass(opts);

  const f = projection.footprint;
  if (!projection.cell || !f) return;

  const pal = style.palette ?? (style.darkMode ? TREE_DARK_PALETTE : TREE_LIGHT_PALETTE);
  const ex = finiteNumber(style.exposure, 1);
  const ct = finiteNumber(style.contrast, 1);

  const renderPass = pass.renderPass ?? "color";
  const isMask = renderPass === "depthMask";
  const drawDetails = shouldDrawInRenderPass(renderPass, false);

  const seedKey: ShapeSeed = identity.seedKey ?? identity.seed ?? `tree|${f.r0}|${f.c0}`;
  const { x, y, w, h } = footprintToPx(f, projection);
  const baseX = x + w / 2;
  const baseY = y + h;

  const appear = applyShapeMods({
    p, x: baseX, y: baseY, r: Math.min(w, h),
    opts: { alpha: 255, timeMs: lifecycle.timeMs, rootAppearK: lifecycle.rootAppearK, selectK: lifecycle.selectK },
    mods: {
      appear: { anchor: "bottom-center", ease: "back" },
      rotationOsc: { amp: TREE.windRot, speed: TREE.windHz, phase: seeded01(seedKey, "wind") * Math.PI * 2 },
    },
  });
  const alpha = isMask
    ? Math.round(finiteNumber(pass.maskAlpha, 255) * clamp01(finiteNumber(appear.alpha, 255) / 255))
    : finiteNumber(appear.alpha, 255);

  const trunkW = w * TREE.trunkW;
  const trunkH = h * TREE.trunkH;
  const canopyHalfW = (w * TREE.canopyW) / 2;
  const tierH = h * TREE.tierH * (1 - TREE.trunkH);

  const light = sampleDirectionalLightRect({ x, y, w, h }, style.lightCtx ?? null);
  const leaves = applySrgbExposureContrast(pick(pal.foliage, seeded01(seedKey, "color")), ex, ct);
  const trunk = applySrgbExposureContrast(pal.trunk, ex, ct);
  const highlight = mixRgb(leaves, light.lightColor, 0.32);
  const shadow = mixRgb(leaves, light.shadowColor, 0.22);

  p.push();
  p.translate(appear.x, appear.y);
  p.scale(appear.scaleX, appear.scaleY);
  p.rotate(appear.rotation);
  p.noStroke();

  fillRgb(p, shapeColorForRenderPass(renderPass, trunk, pass.maskColor), alpha);
  p.rect(-trunkW / 2, -trunkH, trunkW, trunkH);

  for (let i = 0; i < TREE.tiers; i++) {
    const halfW = canopyHalfW * Math.pow(TREE.tierShrink, i);
    const bottom = -trunkH - i * tierH * TREE.tierOverlap;
    const tip = bottom - tierH;

    fillRgb(p, shapeColorForRenderPass(renderPass, leaves, pass.maskColor), alpha);
    p.beginShape();
    p.vertex(-halfW, bottom);
    p.vertex(halfW, bottom);
    p.vertex(0, tip);
    p.endShape(p.CLOSE);

    if (drawDetails) {
      paintDirectionalTriangleBands(
        p,
        { leftX: -halfW, rightX: halfW, baseY: bottom, apexX: 0, apexY: tip },
        light,
        { alpha, highlightColor: highlight, shadowColor: shadow }
      );
    }
  }

  p.pop();
}
