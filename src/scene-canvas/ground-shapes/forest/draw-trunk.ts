import { fillRgb, mixRgb, rgbaCss, type RGB } from "../../modifiers/index";
import type { ShapeCanvas } from "../../shapes/types";
import type { FarTreeColors } from "./variants";

// Trunk silhouette, snow strip, and the buried base cutout.
export function drawTreeTrunk(p: ShapeCanvas, trunk: { w: number; h: number }, colors: FarTreeColors, H: number, detail: boolean, barkVariation: number, baseVariation: number, softBase: boolean) {
  const ctx = p.drawingContext;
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
