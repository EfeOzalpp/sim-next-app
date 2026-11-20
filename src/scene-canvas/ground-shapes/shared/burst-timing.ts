import { seeded01 } from "../../modifiers/index";

// 0 between spills; inside one, ramps up to 1 and back down. Each `every`-second window holds one spill
// of `duration` seconds at a seeded moment, so spills arrive at uneven intervals.
export function burstDensity(bursts: Bursts, seed: number, atSec: number) {
  const { start, duration } = burstWindowAt(bursts, seed, atSec);
  const k = (atSec - start) / duration;
  if (k < 0 || k > 1) return 0;
  return Math.sin(Math.PI * k);
}

export function burstWindowAt(bursts: Bursts, seed: number, atSec: number) {
  const longest = typeof bursts.duration === "number" ? bursts.duration : Math.max(...bursts.duration);
  let start: number;
  let index: number;
  if (typeof bursts.every === "number") {
    const every = Math.max(bursts.every, longest + 0.1);
    index = Math.floor(atSec / every);
    start = index * every + seeded01(seed, `burst${index}`) * (every - longest);
  } else {
    [start, index] = spillStartBefore(bursts.every, longest, seed, atSec);
  }
  const duration = spillDuration(bursts.duration, seed, index);
  return { start, duration, index };
}

export type Bursts = { every: number | readonly [number, number]; duration: number | readonly [number, number] };

function spillDuration(duration: Bursts["duration"], seed: number, index: number) {
  if (typeof duration === "number") return duration;
  return duration[0] + (duration[1] - duration[0]) * seeded01(seed, `dur${index}`);
}

// Spill starts for a ranged `every`: each gap is seeded within the range, so the sequence is the same on every
// run. Starts are cached per stream and extended as time moves forward. Gaps never fall below the longest spill.
const spillStarts = new Map<string, number[]>();

function spillStartBefore(range: readonly [number, number], longest: number, seed: number, atSec: number): [number, number] {
  const lo = Math.max(range[0], longest + 0.1);
  const hi = Math.max(lo, range[1]);
  const key = `${seed}|${lo}|${hi}`;
  let starts = spillStarts.get(key);
  if (!starts) {
    starts = [seeded01(seed, "first") * lo];
    spillStarts.set(key, starts);
  }
  while (starts[starts.length - 1] <= atSec) {
    const i = starts.length;
    starts.push(starts[i - 1] + lo + (hi - lo) * seeded01(seed, `gap${i}`));
  }
  // Last start at or before atSec.
  let a = 0;
  let b = starts.length - 1;
  while (a < b) {
    const m = (a + b + 1) >> 1;
    if (starts[m] <= atSec) a = m;
    else b = m - 1;
  }
  return starts[a] <= atSec ? [starts[a], a] : [-Infinity, -1];
}

