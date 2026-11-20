import { fillRgb, mixRgb } from "../../modifiers/index";
import type { ShapeCanvas } from "../../shapes/types";
import type { FarTreeColors, FarTreeTier } from "./variants";

// Snow-cap coordinates: lower lip scallops and the shaded fold.
// Tier snow.left/right anchors are authored in variants/.
export function drawTreeSnow(p: ShapeCanvas, tier: FarTreeTier, colors: FarTreeColors, H: number, detail: boolean, variation: number) {
  if (!tier.snow) return;
  const ctx = p.drawingContext;
  const tierBaseY = -tier.base * H;
  const apexY = tierBaseY - tier.h * H;
  const half = (tier.w * H) / 2;
  const apexX = (tier.apexX ?? 0) * half;
  const at = (pt: { x: number; y: number }) => [apexX * (1 - pt.y) + pt.x * half, apexY + pt.y * tier.h * H] as const;
  const [lx, ly] = at(tier.snow.left);
  const [rx, ry] = at(tier.snow.right);
  fillRgb(p, colors.snow);
  if (detail) {
    const capH = tier.h * H;
    // Stable variations give each tier a slightly different load of settled snow.
    // Keep the scallops broad so small caps still read as a single snow mass.
    const sag = 0.75 + variation * 0.5;
    const middleT = 0.48 + variation * 0.08;
    const lip = (t: number, drop: number) => [
      lx + (rx - lx) * t,
      ly + (ry - ly) * t + capH * drop * sag,
    ] as const;
    const middle = lip(middleT, 0.025);
    ctx.beginPath();
    ctx.moveTo(apexX, apexY);
    ctx.lineTo(lx, ly);
    ctx.quadraticCurveTo(...lip(0.1, 0.075), ...lip(0.22, 0.04));
    ctx.quadraticCurveTo(...lip(0.29, 0.055), ...lip(0.35, -0.008));
    ctx.quadraticCurveTo(...lip(0.43, 0.055), ...middle);
    ctx.quadraticCurveTo(...lip(0.65, 0.055), ...lip(0.75, -0.018));
    ctx.quadraticCurveTo(...lip(0.88, 0.015), rx, ry);
    ctx.closePath();
    ctx.fill();
    // A curved shaded fold follows the loaded snow, staying on the left-facing side.
    fillRgb(p, mixRgb(colors.snow, colors.body, 0.18));
    ctx.beginPath();
    ctx.moveTo(apexX, apexY);
    ctx.lineTo(lx, ly);
    ctx.quadraticCurveTo(...lip(0.1, 0.075), ...lip(0.22, 0.04));
    ctx.quadraticCurveTo(...lip(0.29, 0.055), ...lip(0.35, -0.008));
    ctx.quadraticCurveTo(...lip(0.43, 0.055), ...middle);
    ctx.quadraticCurveTo(apexX - half * (0.035 + variation * 0.035), apexY + capH * 0.3, apexX, apexY);
    ctx.closePath();
    ctx.fill();
  } else {
    p.triangle(apexX, apexY, lx, ly, rx, ry);
  }
}
