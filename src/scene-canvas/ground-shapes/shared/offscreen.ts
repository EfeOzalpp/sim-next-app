// src/scene-canvas/ground-shapes/shared/offscreen.ts

const canvases = new Map<string, HTMLCanvasElement>();

// A cleared, target-sized canvas reused per name, with the target's transform applied.
export function offscreenContext(name: string, target: CanvasRenderingContext2D) {
  if (typeof document === "undefined") return null;
  let canvas = canvases.get(name);
  if (!canvas) {
    canvas = document.createElement("canvas");
    canvases.set(name, canvas);
  }
  if (canvas.width !== target.canvas.width) canvas.width = target.canvas.width;
  if (canvas.height !== target.canvas.height) canvas.height = target.canvas.height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(target.getTransform());
  return ctx;
}

// Draws a whole offscreen canvas onto the target in device pixels, optionally blurred (device pixels).
export function compositeOnto(
  target: CanvasRenderingContext2D,
  source: CanvasRenderingContext2D,
  op: GlobalCompositeOperation = "source-over",
  blurPx = 0
) {
  target.save();
  target.setTransform(1, 0, 0, 1, 0, 0);
  target.globalCompositeOperation = op;
  if (blurPx > 0.25) target.filter = `blur(${blurPx}px)`;
  target.drawImage(source.canvas, 0, 0);
  target.restore();
}
