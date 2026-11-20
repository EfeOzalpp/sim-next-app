import type { ShapeCanvas } from "../../shapes/types";
import type { FarTreeColors, FarTreeTier } from "./variants";
import { drawTreeTrunk } from "./draw-trunk";
import { drawTreeTier } from "./draw-tier";
import { clipBuriedCanopy, drawCanopyDrift } from "./buried-canopy";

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
  softBase = false,
  buriedCanopy = false
) {
  const H = sizePx;
  const detail = detailed && H >= 14;
  const ctx = p.drawingContext;

  p.push();
  p.translate(x, baseY);
  p.rotate(lean);
  p.noStroke();
  const canopyInSnow = buriedCanopy && tiers.length > 0;
  if (canopyInSnow) clipBuriedCanopy(p, tiers[0], H, baseVariation);
  if (trunk) drawTreeTrunk(p, trunk, colors, H, detail, barkVariation, baseVariation, softBase);
  for (const [tierIndex, tier] of tiers.entries()) {
    const variation = (Math.sin(barkVariation * 17 + baseVariation * 11 + tierIndex * 2.4) + 1) / 2;
    drawTreeTier(p, tier, colors, H, detail, variation);
  }
  if (canopyInSnow) {
    ctx.restore();
    drawCanopyDrift(p, tiers[0], colors, H, detail, baseVariation);
  }
  p.pop();
}
