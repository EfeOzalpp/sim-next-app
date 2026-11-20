import { rgbaCss, type RGB } from "../../modifiers/index";
import type { ShapeCanvas } from "../../shapes/types";

// A flattened Gaussian contact shadow, varied per tree and kept level with the snow.
export function paintTreeGrounding(
  p: ShapeCanvas,
  x: number,
  y: number,
  size: number,
  variation: number,
  depth: number,
  dark: boolean,
  canopyWidth = 0
) {
  const opacity = 0.24 * (1 - Math.max(0, Math.min(10, depth)) / 10);
  if (opacity <= 0) return;
  const color: RGB = dark ? { r: 57, g: 64, b: 108 } : { r: 105, g: 128, b: 173 };
  const ctx = p.drawingContext;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate((variation - 0.5) * 0.16);
  ctx.scale(Math.max(1, size * (0.2 + variation * 0.08), canopyWidth * 0.65), Math.max(0.6, size * (0.03 + variation * 0.015)));
  const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
  const edge = Math.exp(-4.5);
  for (let i = 0; i <= 10; i++) {
    const r = i / 10;
    const alpha = (Math.exp(-4.5 * r * r) - edge) / (1 - edge);
    gradient.addColorStop(r, rgbaCss(color, opacity * alpha));
  }
  ctx.fillStyle = gradient;
  ctx.fillRect(-1, -1, 2, 2);
  ctx.restore();

  if (canopyWidth > 0) {
    // A tighter core under the lowest branches sells their contact with the snow.
    // It stays level with the ground even when the tree leans.
    ctx.save();
    ctx.translate(x, y + size * 0.008);
    ctx.scale(Math.max(1, canopyWidth * 0.48), Math.max(0.6, size * 0.012));
    const contact = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
    contact.addColorStop(0, rgbaCss(color, opacity * 1.25));
    contact.addColorStop(0.45, rgbaCss(color, opacity * 0.65));
    contact.addColorStop(1, rgbaCss(color, 0));
    ctx.fillStyle = contact;
    ctx.fillRect(-1, -1, 2, 2);
    ctx.restore();
  }
}
