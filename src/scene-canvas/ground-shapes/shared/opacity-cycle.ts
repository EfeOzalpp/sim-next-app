import { seeded01 } from "../../modifiers/index";
import type { GroundOpacityCycle } from "../types";

interface Event { start: number; duration: number }
const events = new WeakMap<GroundOpacityCycle, Event[]>();
const ease = (t: number) => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };

export function groundOpacityAt(cycle: GroundOpacityCycle, time: number) {
  const range = (values: readonly [number, number], salt: string) => {
    const lo = Math.max(0.05, Math.min(...values));
    const hi = Math.max(lo, Math.max(...values));
    return lo + (hi - lo) * seeded01(cycle.seed ?? 0, salt);
  };
  let stream = events.get(cycle);
  if (!stream) {
    stream = [{ start: range(cycle.waitSec, "wait0"), duration: range(cycle.durationSec, "duration0") }];
    events.set(cycle, stream);
  }
  while (stream[stream.length - 1].start + stream[stream.length - 1].duration <= time) {
    const previous = stream[stream.length - 1], index = stream.length;
    stream.push({ start: previous.start + previous.duration + range(cycle.waitSec, `wait${index}`), duration: range(cycle.durationSec, `duration${index}`) });
  }
  let lo = 0, hi = stream.length - 1;
  while (lo < hi) {
    const mid = (lo + hi + 1) >>> 1;
    if (stream[mid].start <= time) lo = mid; else hi = mid - 1;
  }
  const event = stream[lo], local = time - event.start;
  if (local < 0 || local >= event.duration) return 0;
  const fadeIn = Math.max(0.05, cycle.fadeInSec ?? 8), fadeOut = Math.max(0.05, cycle.fadeOutSec ?? 10);
  const scale = Math.min(1, event.duration / (fadeIn + fadeOut));
  return Math.max(0, Math.min(1, cycle.alpha ?? 1)) * ease(local / (fadeIn * scale)) * ease((event.duration - local) / (fadeOut * scale));
}
