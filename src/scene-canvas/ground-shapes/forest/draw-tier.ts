import { fillRgb, mixRgb } from "../../modifiers/index";
import type { ShapeCanvas } from "../../shapes/types";
import type { FarTreeColors, FarTreeTier } from "./variants";
import { drawTreeSnow } from "./draw-snow";

// Foliage outline and optional soft tip; snow follows while the tip clip is active.
export function drawTreeTier(p: ShapeCanvas, tier: FarTreeTier, colors: FarTreeColors, H: number, detail: boolean, variation: number) {
  const ctx = p.drawingContext;
  const tierBaseY = -tier.base * H;
  const apexY = tierBaseY - tier.h * H;
  const half = (tier.w * H) / 2;
  const apexX = (tier.apexX ?? 0) * half;
  const softTip = detail && !!tier.snow && variation > 0.4;
  if (softTip) {
    // Round the foliage and snow together so a sharp dark tip cannot poke through the cap.
    // A slight lean in the rounded crown suggests snow settling to one side.
    const tipT = 0.06 + variation * 0.055;
    const tipY = apexY + tier.h * H * tipT;
    const tipCenterX = apexX * (1 - tipT);
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(tipCenterX - half * tipT, tipY);
    ctx.lineTo(-half, tierBaseY);
    ctx.lineTo(half, tierBaseY);
    ctx.lineTo(tipCenterX + half * tipT, tipY);
    ctx.quadraticCurveTo(apexX + half * (variation - 0.7) * 0.06, apexY, tipCenterX - half * tipT, tipY);
    ctx.closePath();
    ctx.clip();
  }
  fillRgb(p, colors.body);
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
  drawTreeSnow(p, tier, colors, H, detail, variation);
  if (softTip) ctx.restore();
}
