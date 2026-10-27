// src/scene-canvas/ground-shapes/far-forest/draw-tree.ts

import { fillRgb, mixRgb, rgbaCss, type RGB } from "../../modifiers/index";
import type { ShapeCanvas } from "../../shapes/types";
import type { FarTreeColors, FarTreeTier } from "./variants";

// Draws one tree's tiers standing on (x, baseY), sizePx tall: each tier bottom to top, its snow cap over its top.
// `lean` tilts the tree around its base, in radians (positive leans right). A `trunk` draws first, behind the tiers.
export function drawFarTree(
  p: ShapeCanvas,
  tiers: readonly FarTreeTier[],
  colors: FarTreeColors,
  x: number,
  baseY: number,
  sizePx: number,
  lean = 0,
  trunk?: { w: number; h: number },
  detailed = false,
  barkVariation = 0.5,
  baseVariation = 0.5,
  softBase = false
) {
  const H = sizePx;
  const detail = detailed && H >= 14;
  const ctx = p.drawingContext;

  p.push();
  p.translate(x, baseY);
  p.rotate(lean);
  p.noStroke();
  if (trunk) {
    const trunkW = trunk.w * H;
    const trunkH = trunk.h * H;
    fillRgb(p, colors.trunk);
    if (detail) {
      const left = -trunkW / 2;
      const right = trunkW / 2;
      const buried = trunkH * (0.1 + barkVariation * 0.18);
      const trunkFill = (color: RGB) => {
        if (!softBase) {
          fillRgb(p, color);
          return;
        }
        // Feather only the buried foot; the upper bark and branches stay crisp.
        const fade = ctx.createLinearGradient(0, -buried * 0.4, 0, -buried * 2.6);
        fade.addColorStop(0, rgbaCss(color, 0));
        fade.addColorStop(1, rgbaCss(color, 1));
        ctx.fillStyle = fade;
      };
      ctx.save();
      // Omit the uneven buried base, leaving the underlying ground visible.
      // Clip only this trunk; clearing pixels here would also erase the forest behind it.
      ctx.beginPath();
      ctx.moveTo(left, -trunkH);
      ctx.lineTo(right, -trunkH);
      if (baseVariation < 0.5) {
        // A single snow-bank cut, sloping in either direction with varied steepness.
        const slope = baseVariation * 2;
        const rightHigh = slope < 0.5;
        const high = buried * (1.2 + (rightHigh ? slope : slope - 0.5));
        const low = buried * 0.4;
        ctx.lineTo(right, -(rightHigh ? high : low));
        ctx.lineTo(left, -(rightHigh ? low : high));
      } else if (baseVariation < 0.75) {
        // A shallow rounded drift rather than a pointed notch.
        ctx.lineTo(right, -buried * 0.7);
        ctx.quadraticCurveTo(trunkW * (baseVariation - 0.65), -buried * 1.5, left, -buried * 0.85);
      } else {
        const notchX = trunkW * (baseVariation - 0.85);
        ctx.lineTo(right, -buried * 0.65);
        ctx.quadraticCurveTo(right * 0.5, -buried * 0.75, notchX, -buried * 1.5);
        ctx.quadraticCurveTo(left * 0.35, -buried * 1.8, left, -buried);
      }
      ctx.closePath();
      trunkFill(colors.trunk);
      ctx.fill();
      ctx.clip();
      if (barkVariation > 0.1) {
        // A simple snow strip wraps past the right edge, trimmed by the trunk clip.
        trunkFill(mixRgb(colors.snow, colors.body, 0.18));
        const top = -trunkH * (0.65 + barkVariation * 0.25);
        const outer = right + trunkW * 0.6;
        const inner = trunkW * (0.04 + barkVariation * 0.06);
        ctx.beginPath();
        ctx.moveTo(outer, top);
        ctx.lineTo(inner, top + trunkH * 0.08);
        ctx.quadraticCurveTo(inner - trunkW * 0.06, -trunkH * 0.4, inner + trunkW * 0.04, 0);
        ctx.lineTo(outer, 0);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    } else {
      p.rect(-trunkW / 2, -trunkH, trunkW, trunkH);
    }
  }
  for (const tier of tiers) {
    const tierBaseY = -tier.base * H;
    const apexY = tierBaseY - tier.h * H;
    const half = (tier.w * H) / 2;
    const apexX = (tier.apexX ?? 0) * half;
    fillRgb(p, colors.body);
    // Small breaks along the boughs keep nearer trees from reading as stacked triangles.
    if (detail) {
      const edge = (side: number, t: number, inset = 0) => {
        ctx.lineTo(apexX * (1 - t) + side * half * (t - inset), apexY + t * tier.h * H);
      };
      ctx.beginPath();
      ctx.moveTo(apexX, apexY);
      edge(-1, 0.38);
      edge(-1, 0.43, 0.12);
      edge(-1, 0.68);
      edge(-1, 0.73, 0.14);
      edge(-1, 1);
      ctx.quadraticCurveTo(apexX, tierBaseY - tier.h * H * 0.08, half, tierBaseY);
      edge(1, 0.76, 0.12);
      edge(1, 0.69);
      edge(1, 0.45, 0.1);
      edge(1, 0.38);
      ctx.closePath();
      ctx.fill();
      fillRgb(p, mixRgb(colors.body, colors.trunk, 0.22));
      p.triangle(apexX, apexY, apexX - half * 0.12, tierBaseY - tier.h * H * 0.06, -half, tierBaseY);
    } else {
      p.triangle(apexX, apexY, -half, tierBaseY, half, tierBaseY);
    }

    if (tier.snow) {
      // Tier units to pixels; the apex shift fades out toward the base so points stay on the slanted edges.
      const at = (pt: { x: number; y: number }) => [apexX * (1 - pt.y) + pt.x * half, apexY + pt.y * tier.h * H] as const;
      const [lx, ly] = at(tier.snow.left);
      const [rx, ry] = at(tier.snow.right);
      fillRgb(p, colors.snow);
      if (detail) {
        const capH = tier.h * H;
        const middleX = lx + (rx - lx) * 0.52;
        const middleY = ly + (ry - ly) * 0.52;
        ctx.beginPath();
        ctx.moveTo(apexX, apexY);
        ctx.lineTo(lx, ly);
        ctx.quadraticCurveTo(lx + (rx - lx) * 0.2, ly + capH * 0.09, middleX, middleY);
        ctx.quadraticCurveTo(lx + (rx - lx) * 0.8, ry - capH * 0.06, rx, ry);
        ctx.closePath();
        ctx.fill();
        // A narrow shaded fold gives the snow volume without adding texture noise.
        fillRgb(p, mixRgb(colors.snow, colors.body, 0.18));
        p.triangle(apexX, apexY, lx, ly, middleX, middleY);
      } else {
        p.triangle(apexX, apexY, lx, ly, rx, ry);
      }
    }
  }
  p.pop();
}
