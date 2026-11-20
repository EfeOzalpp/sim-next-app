import { seeded01 } from "../modifiers/index";
import type { ResolvedRippleZone } from "./types";

export interface RippleBandState {
  phase: "approach" | "splash" | "retreat";
  index: number;
  progress: number;
  // Position across the zone, 0 = left bank, 1 = right bank.
  fraction: number;
  alpha: number;
}

const ease = (t: number) => {
  t = Math.max(0, Math.min(1, t));
  return t * t * (3 - 2 * t);
};

// Broad, overlapping visibility patches travel from top to bottom independently of
// its cross-channel motion. Only opacity changes; the cached curve stays put.
export function rippleZoneLengthAlpha(zone: ResolvedRippleZone, band: number, time: number, along: number) {
  along = Math.max(0, Math.min(1, along));
  const phase = seeded01(zone.seed, `length-phase${band}`) * Math.PI * 2;
  const angle = time / zone.lengthPeriod * Math.PI * 2;
  // Both components share one downward travel speed, so the pattern flows
  // together rather than pulling its bright stretches in opposing directions.
  const signal = 0.65 * Math.sin(along * Math.PI * 3.6 - angle + phase)
    + 0.35 * Math.sin(along * Math.PI * 6.2 - angle * (6.2 / 3.6) + phase * 1.7);
  const patches = ease((signal + 0.25) / 0.65);
  const distanceFade = zone.topAlpha + (1 - zone.topAlpha) * ease(along);
  const ends = ease(along / 0.035) * ease((1 - along) / 0.035);
  return patches * distanceFade * ends;
}

// Each line sways inside its own lane, a quarter lane each way, so lines never meet or reach a bank.
export function rippleZoneLaneAt(zone: ResolvedRippleZone, band: number, time: number) {
  const period = Math.max(0.5, zone.period) * (0.85 + seeded01(zone.seed, `zone-speed${band}`) * 0.3);
  const phase = seeded01(zone.seed, `zone-phase${band}`) * Math.PI * 2;
  return (band + 0.5 + 0.25 * Math.sin(time / period * Math.PI * 2 + phase)) / zone.lines;
}

// Foam uses this bank-arrival timing. No separate
// timer, accumulating deltas, or dependence on which layer renders first.
export function rippleZoneBandAt(zone: ResolvedRippleZone, band: number, time: number): RippleBandState {
  const period = Math.max(0.5, zone.period) * (0.85 + seeded01(zone.seed, `zone-speed${band}`) * 0.3);
  const splash = Math.max(0.05, Math.min(period * 0.25, zone.splashSec));
  const travel = (period - splash) / 2;
  const cycle = time / period + seeded01(zone.seed, `zone-phase${band}`);
  const index = Math.floor(cycle);
  const local = (cycle - index) * period;
  let phase: RippleBandState["phase"], progress: number, distance: number, alpha: number;
  if (local < travel) {
    phase = "approach";
    progress = local / travel;
    distance = 1 - ease(progress);
    // Vanish a little before touching the bank, as with the earlier wave.
    alpha = ease(progress / 0.12) * ease((0.9 - progress) / 0.15);
  } else if (local < travel + splash) {
    phase = "splash";
    progress = (local - travel) / splash;
    distance = 0;
    alpha = 0;
  } else {
    phase = "retreat";
    progress = (local - travel - splash) / travel;
    distance = ease(progress);
    alpha = ease(progress / 0.15) * ease((1 - progress) / 0.15);
  }
  const fraction = band === 0 ? distance * 0.8 / zone.lines
    : band === zone.lines - 1 ? 1 - distance * 0.8 / zone.lines
    : (band + 0.5 + (0.5 - distance) * 0.6) / zone.lines;
  return { phase, progress, index, fraction, alpha };
}
