interface Landing {
  x: number;
  top: number;
  bottom: number;
  radius: number;
  startSec: number;
  endSec: number;
}

// Reserve the full slide path and lifetime, so a flake never needs to jump or disappear
// to avoid another one after landing. Rejected hits keep their decision for that cycle.
export class LensSnowSpacing {
  private landings = new Map<string, Landing & { accepted: boolean }>();

  expire(timeSec: number) {
    for (const [key, landing] of this.landings) {
      if (landing.endSec <= timeSec) this.landings.delete(key);
    }
  }

  reserve(key: string, landing: Landing): boolean {
    const existing = this.landings.get(key);
    if (existing) return existing.accepted;
    let accepted = true;
    for (const other of this.landings.values()) {
      if (!other.accepted || landing.startSec >= other.endSec || other.startSec >= landing.endSec) continue;
      const dx = landing.x - other.x;
      const dy = Math.max(0, landing.top - other.bottom, other.top - landing.bottom);
      const distance = landing.radius + other.radius + 4;
      if (dx * dx + dy * dy < distance * distance) {
        accepted = false;
        break;
      }
    }
    this.landings.set(key, { ...landing, accepted });
    return accepted;
  }
}

interface SpacingState {
  width: number;
  height: number;
  timeSec: number;
  spacing: LensSnowSpacing;
}

const contexts = new WeakMap<CanvasRenderingContext2D, WeakMap<object, SpacingState>>();

export function lensSnowSpacing(ctx: CanvasRenderingContext2D, spec: object, width: number, height: number, timeSec: number) {
  let layers = contexts.get(ctx);
  if (!layers) {
    layers = new WeakMap();
    contexts.set(ctx, layers);
  }
  let state = layers.get(spec);
  if (!state || state.width !== width || state.height !== height || timeSec < state.timeSec) {
    state = { width, height, timeSec, spacing: new LensSnowSpacing() };
    layers.set(spec, state);
  }
  state.timeSec = timeSec;
  state.spacing.expire(timeSec);
  return state.spacing;
}
