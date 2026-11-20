import { rgbaCss } from "../../modifiers/index";
import type { ShapeCanvas } from "../../shapes/types";
import type { FarTreeColors, FarTreeTier } from "./variants";

// Ground-level snow-bank cutouts. The caller restores this clip after drawing the canopy.
export function clipBuriedCanopy(p: ShapeCanvas, tier: FarTreeTier, H: number, baseVariation: number) {
  const ctx = p.drawingContext;
  const half = tier.w * H / 2;
  const depth = H * (0.022 + baseVariation * 0.018);
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(-H, -H * 2);
  ctx.lineTo(H, -H * 2);
  ctx.lineTo(H, 0);
  ctx.lineTo(half, -depth * 0.25);
  ctx.quadraticCurveTo(half * 0.7, -depth * 1.7, half * 0.35, -depth * 0.8);
  ctx.quadraticCurveTo(half * 0.1, -depth * 0.35, -half * 0.15, -depth * 1.1);
  ctx.quadraticCurveTo(-half * 0.45, -depth * (1.6 + baseVariation), -half * 0.7, -depth * 0.65);
  ctx.quadraticCurveTo(-half * 0.9, -depth * 0.15, -half, -depth * 0.4);
  ctx.lineTo(-H, 0);
  ctx.closePath();
  ctx.clip();
}

// Snow bridge and ground drift coordinates, in tree-height and tier-half-width units.
// Drawn after the buried-canopy clip is restored so the drift can reach the ground.
export function drawCanopyDrift(p: ShapeCanvas, tier: FarTreeTier, colors: FarTreeColors, H: number, detail: boolean, baseVariation: number) {
  if (!detail || !tier.snow) return;
  const ctx = p.drawingContext;
  const capH = tier.h * H;
  const half = tier.w * H / 2;
  const apexX = (tier.apexX ?? 0) * half;
  const at = (pt: { x: number; y: number }) => ({
    x: apexX * (1 - pt.y) + pt.x * half,
    y: -capH + pt.y * capH,
  });
  const left = at(tier.snow.left);
  const right = at(tier.snow.right);
  const join = (t: number) => ({
    x: left.x + (right.x - left.x) * t,
    y: left.y + (right.y - left.y) * t - H * 0.025,
  });
  const a = join(0.25);
  const b = join(0.78);
  const spread = 0.32 + baseVariation * 0.12;
  const drift = ctx.createLinearGradient(0, -H * 0.055, 0, H * 0.035);
  drift.addColorStop(0, rgbaCss(colors.snow, 1));
  drift.addColorStop(0.5, rgbaCss(colors.snow, 1));
  drift.addColorStop(1, rgbaCss(colors.snow, 0));
  ctx.fillStyle = drift;
  ctx.beginPath();
  ctx.moveTo(a.x, a.y);
  ctx.quadraticCurveTo(a.x + half * 0.08, a.y + capH * 0.18, -half * spread, -H * 0.045);
  ctx.quadraticCurveTo(-half * (spread + 0.2), -H * 0.01, -half * spread, H * 0.02);
  ctx.quadraticCurveTo(half * 0.08, H * 0.045, half * (spread + 0.1), H * 0.015);
  ctx.quadraticCurveTo(half * (spread + 0.25), -H * 0.005, half * spread, -H * 0.055);
  ctx.quadraticCurveTo(b.x - half * 0.05, b.y + capH * 0.18, b.x, b.y);
  ctx.quadraticCurveTo((a.x + b.x) / 2, Math.min(a.y, b.y) - H * 0.035, a.x, a.y);
  ctx.closePath();
  ctx.fill();
}
