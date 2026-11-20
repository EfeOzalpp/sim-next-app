import type { GroundPuffMotion } from "./types";

// Quadratic flight relative to a launch point. The caller applies local perspective scale.
export function puffMotionAt(motion: GroundPuffMotion, t: number, jitterX = 0, jitterY = 0) {
  const jitter = Math.max(0, motion.jitter ?? 0.12);
  const u = 1 - t;
  const cx = motion.curve.x + jitterX * jitter;
  const cy = motion.curve.y + jitterY * jitter;
  return {
    x: 2 * u * t * cx + t * t * motion.to.x,
    y: 2 * u * t * cy + t * t * motion.to.y,
  };
}
