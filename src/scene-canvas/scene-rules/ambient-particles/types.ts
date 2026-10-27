import type { RuntimePreset } from "../runtimePreset";

interface AmbientParticleColorStop {
  color: string;
  alpha?: number;
}

export interface AmbientParticleLayerSpec {
  shape?: "dot" | "rain";
  count: number | readonly [number, number];
  xRange?: readonly [number, number];
  yRange?: readonly [number, number];
  sizePx: readonly [number, number];
  lengthPx?: readonly [number, number];
  slantPx?: readonly [number, number];
  lineWidthPx?: readonly [number, number];
  speedX?: readonly [number, number];
  speedY?: readonly [number, number];
  color: string | readonly AmbientParticleColorStop[];
  alpha?: number;
  seed?: number;
}

// Falling snow. Each flake loops: it falls in from above the screen, easing slower as it goes, swaying with its
// group in shared gusts and growing as it nears the viewer; then it fades out, or a share of them hit the lens:
// they jump to a soft blob, stick, some slide down slowly, and fade away.
export interface SnowFallSpec {
  // "dot" (default) or "crystal": six-fold stars and hexagon plates that spin as they fall and stay crisp on the lens.
  shape?: "dot" | "crystal";
  // Flakes at full intensity.
  count: number;
  // Seconds to fall, slowest and fastest.
  fallSec: readonly [number, number];
  // How far flakes fall, as fractions of canvas height measured from just above the top.
  fallK: readonly [number, number];
  // Starting radius range in pixels.
  sizePx: readonly [number, number];
  // Size multiplier reached by the end of the fall. Default 2.
  grow?: number;
  // A `chance` share of flakes spawn `scale` times bigger.
  big?: { chance: number; scale: number };
  // Share of flakes that drift in from the left or right edge instead of falling from the top. Default 0.
  sides?: number;
  // Steady sideways wind in pixels over a whole fall, plus or minus for gusts. Default 0.
  wind?: number;
  // Gust sway amplitude in pixels. Default 40.
  sway?: number;
  // Flakes sway in this many groups that share a gust. Default 4.
  groups?: number;
  // Seconds per gust cycle. Default 9.
  gustSec?: number;
  // Intensity clock: the visible share of flakes swings between `min` and 1 every `periodSec`.
  intensity?: { min: number; periodSec: number };
  // Lens hits: `chance` of a flake hitting, extra size it grows into on the way in, seconds it stays stuck,
  // share of stuck flakes that slide, and how far they slide in pixels before stopping. Stuck flakes
  // hold completely still before fading out at the end of their stay.
  hit?: { chance: number; size: number; holdSec: readonly [number, number]; slideShare: number; slidePx: number };
  color: string;
  alpha?: number;
  seed?: number;
}

export interface AmbientParticlesSceneSpec {
  layers: readonly AmbientParticleLayerSpec[];
  snow?: readonly SnowFallSpec[];
  runtimePreset?: RuntimePreset<AmbientParticlesSceneSpec | null>;
}
