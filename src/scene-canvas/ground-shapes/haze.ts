import { rgbaCss, seeded01 } from "../modifiers/index";
import type { ShapeCanvas } from "../shapes/types";
import type { ResolvedGroundHaze } from "./types";

// Each authored haze keeps one texture per mode; time only changes its composite transform.
const textures = new WeakMap<ResolvedGroundHaze, Map<boolean, HTMLCanvasElement>>();

function texture(haze: ResolvedGroundHaze, dark: boolean) {
  let modes = textures.get(haze);
  if (!modes) {
    modes = new Map();
    textures.set(haze, modes);
  }
  const cached = modes.get(dark);
  if (cached) return cached;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  const color = dark ? haze.darkColor : haze.color;
  const gradient = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
  const edge = Math.exp(-5);
  for (let i = 0; i <= 24; i++) {
    const r = i / 24;
    gradient.addColorStop(r, rgbaCss(color, (Math.exp(-5 * r * r) - edge) / (1 - edge)));
  }
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 256, 256);
  modes.set(dark, canvas);
  return canvas;
}

export function drawHaze(p: ShapeCanvas, hazes: readonly ResolvedGroundHaze[], y: (row: number) => number, dark: boolean, timeSec: number) {
  const ctx = p.drawingContext;
  for (const haze of hazes) {
    const sprite = texture(haze, dark);
    if (!sprite) continue;
    const phase = seeded01(haze.seed ?? 0, "haze-phase") * Math.PI * 2;
    const t = timeSec * Math.PI * 2 / Math.max(1, haze.periodSec ?? 80) + phase;
    const w = haze.width * p.width;
    const h = haze.height * p.height;
    // Two overlapping lobes breathe at different rates, rather than moving as one rigid oval.
    for (let lobe = 0; lobe < 2; lobe++) {
      const a = t + lobe * 2.1;
      ctx.save();
      ctx.globalAlpha *= Math.max(0, Math.min(1, haze.alpha ?? 0.12)) * (0.52 + Math.sin(a * 0.73) * 0.05);
      ctx.translate(haze.center.x + (lobe - 0.5) * w * 0.2 + Math.sin(a * 0.83) * p.width * 0.009,
        y(haze.center.row) + Math.sin(a * 0.61) * p.height * 0.004);
      ctx.rotate(Math.sin(a * 0.47) * 0.018);
      const width = w * (0.85 + Math.sin(a * 0.57) * 0.045);
      const height = h * (1 + Math.sin(a * 0.91) * 0.08);
      ctx.drawImage(sprite, -width / 2, -height / 2, width, height);
      ctx.restore();
    }
  }
}
