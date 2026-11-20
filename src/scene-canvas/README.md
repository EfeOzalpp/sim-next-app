## Scene Canvas

Canvas2D subsystem for the app's 2.5D city scenes. It owns the React host for mounting canvas instances, authored scene profiles selected by host id, placement composition, and the runtime that turns scene items into layered canvas draw calls.

<br>

### Notable Features

- Resolves scene profiles from lookup keys like `start`, `questionnaire`, `city`, and `spotlight`.
- Converts authored placement rules into runtime `EngineFieldItem[]`.
- Draws backgrounds, atmosphere, foliage, particles, lights, shapes, and depth overlays through explicit render passes.
- Coordinates active canvas instances through one shared `requestAnimationFrame` scheduler.
- Exposes shape drawers that `graph-runtime` reuses for offscreen sprite texture generation.

<br>

### Architecture
| | |
| :--- | :--- |
| **Engine Host** | React boundary that selects a host definition, starts/stops runtime, sends live inputs, and wires shape pointer callbacks |
| **Host Definitions** | Mount ids, scene keys, DPR policy, FPS caps, canvas bounds, z-index, and cross-canvas stop behavior |
| **Scene Rules** | Authored profiles for padding, placement rules, backgrounds, fog, foliage, ambient particles, and render-cache policy |
| **Scene Logic** | Resolves runtime placements and authored light sources, then composes field items for the renderer |
| **Grid Layout** | Perspective grid metrics, occupancy, forbidden cells, row sizing, and viewport-coordinate helpers |
| **Runtime Engine** | Canvas lifecycle, resize handling, mutable controls, field/style/input state, scheduler registration, and cleanup |
| **Render Passes** | Layered draw path for background, atmosphere, foliage, particles, lighting, shapes, and depth |
| **Shape Adapter** | Registry boundary that maps field item shape names to authored Canvas2D draw functions |
| **Modifiers** | Reusable helpers for transforms, color, particles, lighting, projection, appear/select/hover effects |

<br>

### Flow

```txt
EngineHost
  -> HOST_DEFS[id]
  -> useCanvasEngine()
     -> startCanvasEngine()
     -> shared frame scheduler
  -> useSceneField()
     -> scene-rules profile
     -> scene-logic placement composition
     -> EngineControls.setSceneProfile / setFieldItems / setFieldStyle
  -> runtime/engine/loop.ts
     -> render passes
```

<br>

### Scene Sizing

Tree dimensions scale with canvas height as before. Shadow strokes also grow with
canvas height by default. Set `grow: false` on an individual stroke to scale its
thickness and blur by width instead, using the `1025:481` reference aspect ratio
in `shared/sceneSizing.ts`. Existing `height` and `blur` values retain their original
size at that ratio. Shadow `height` means thickness perpendicular to its path.
Masked shadows and their reference shadows each respect their own `grow` setting;
`within` itself does not change sizing. Ground paths and shadow positions still
follow the perspective grid.

### Ground Fill Direction

In either `fill` or `darkFill`, `topColor` blends down to `color` as before.
Use `leftColor` instead for a horizontal blend from the visible left edge to
`color` at the visible right edge. If both are supplied, `leftColor` takes priority
over `topColor` and `nearColor`. A fill with only `color` stays solid.

### Forest Snow Colors

Each `forest` band accepts `snowColor` and `darkSnowColor` RGB overrides. These
set the snow color after atmospheric depth tinting, so it can match nearby ground.
At night, `darkSnowColor` falls back to `snowColor`, then to the default tree palette.
The three mid-tree bands are authored in `scene-rules/placement-rules/effects/sim.ts`.
Trunkless variations extend the lowest cap into a soft drift at ground level.

### Sky Veil

`skyShapes` in `scene-rules/backgrounds/sim.ts` draws a full-width sky-colored
veil at full opacity, covering the moon. A background shape with an
`opacityCycle` is cached in its own group so only its composition opacity
changes each frame.

### Ripple Zones

Water ripples use `WATER_RIPPLE_ZONE` in
`scene-rules/placement-rules/effects/sim.ts`, assigned through `rippleZones`.
Draw a closed `path` like a ground shape, including `curve`, `round`, and
`smooth`. Mark the two end edges with `line: false` on each edge's destination
point (the same arriving-edge convention as `curve`):

```ts
{ x: 0.63, y: 8.5 },
{ x: 0.48, y: 9.2, line: false }, // cap from the previous point
```

The two remaining open side boundaries shape the waves. Caps still close and
clip the authoring area, and may be tilted for perspective; the wave endpoints
interpolate along those caps, but no ripple follows or closes across them.
Put `line: false` on the first point to mark the closing edge from the last point.
Exactly two marked caps are required when using markers. Unmarked zones retain
the horizontal-cap scanline behavior, including separate concave branches.

`debugFill: { color: { r: 80, g: 210, b: 190 }, alpha: 0.22 }` shows the authoring
area. Remove `debugFill` when finished. Snowbanks cover the zone according to
painter order. `lines` controls the number of side-by-side wave bands (minimum 2).
Each band stays in its own lane, always visible, swaying a quarter lane to each
side with seeded timing; `period` is the average sway cycle in seconds. `width` is percent of canvas height. `alpha`, `color`, `darkColor`,
and `seed` control appearance. Add another object with a unique `id` to
`rippleZones` for a separate area.

Broad soft visibility patches flow from top to bottom along each line, revealing and hiding sections
instead of only fading the whole wave. `lengthPeriod` controls their speed in
seconds (default `period * 1.4`). `topAlpha` scales the far/top opacity (default
0.12), easing to full strength toward the bottom; both ends feather out. These
live stroke gradients reuse the cached curves and preserve puff contact timing.

The boundary curves and stroke command arrays are cached per layout/zone geometry.
Playback interpolates neighboring command coordinates for continuous subpixel
motion instead of snapping to a cached curve. It traces those coordinates live,
without repeating boundary sampling or creating point arrays or Canvas paths.
The old hand-authored `ripples` system has been removed.

### Timed Water Side Shapes

`WATER_SIDE_LEFT` and `WATER_SIDE_RIGHT` in `placement-rules/effects/sim.ts`
have explicit editable `path` coordinates copied from the ripple zone's banks, without an offset. Their
outer edges extend offscreen behind the terrain. The top color is RGB 112/126/178,
blending to 172/183/224 near the camera. Both have very light cast shadows and
occlusion, and a `cutout` matching the ripple block, keeping it clear.

`WATER_SIDE_OPACITY` controls the shared event: 45–60 seconds fully invisible,
then 30–40 seconds including an 8-second rise, hold, and 10-second fall, peaking
at full opacity. Scene-time timing is deterministic and survives skipped frames.
Only composition opacity changes; the surface, cutout, and shadows stay baked.

SIM's `dropsPass` separates existing ground drops into cached items at order -9;
the side shapes draw at -8, below all terrain surfaces. Ripples retain their
existing order -10. Their channel cutout prevents the side shapes from covering
them, so ripple coordinates, motion, and visibility remain unchanged.

### Water Puff Flights

A puff emitter can follow a zone's bank wave directly:

```ts
zone: { id: "main-water", side: "left", along: [0, 0.25] }
```

`along` selects a fraction of that bank's length, from the far/top end (0) toward
the close/bottom end (1); omit it for the whole bank. The spawn line comes from
the same zone outline, so it follows your shape edits. No separate puff path or
wave is required. The zone's `splashSec` (default 1) sets the splash duration.
Puffs time their bank contact with `rippleZoneBandAt`, a scene-time arrival clock
that skipped frames, layer order, and seeking cannot desynchronize. The drawn
ripple lines no longer travel to the banks, so this clock no longer matches a
visible wave. Zone-linked puffs fit their flight into the splash window rather
than using `life` or `bursts`.

Independent emitters can still use `path`, `life`, and `bursts` without a `zone`.
The shared path sampler is retained as `ground-shapes/water-path.ts` for these.

`puffs[].bursts` uses the same seeded clock as blowing snow, for example
`{ every: [8, 20], duration: [1.2, 3.5] }`. It gates new launches; existing puffs
finish their flight after an emission ends. Omit it for continuous emissions.

`motion: { curve: { x: -0.6, y: -1.3 }, to: { x: -1.2, y: 0.15 }, jitter: 0.18 }`
sweeps left, rises, and settles. These are offsets from each launch point in local
perspective-row heights: positive x is screen-right and positive y is down.
`motion` replaces straight `side`/`drift` travel. Positive x values suit the
left-bank emitter; negative x values suit a right-bank emitter.

### Ground Fade Strength

Each line or side fade accepts `strength` from 0 to 1 (default 1). A strength of
0.5 halves the opacity removed throughout its fade area, retaining 50% opacity at
the fully faded edge. Zero disables the fade. Array entries apply independently
and their remaining opacity multiplies wherever they overlap.

### Architectural Drift

This subsystem still carries some architectural drift from the limitations of the initial iteration:

- `runtime/engine/loop.ts` knows too much. It coordinates layout, cache state, render-pass sequencing, interaction effects, and shape dispatch in one hot frame path.
- `runtime/` mixes engine lifecycle/control code with detailed renderer implementation, so orchestration and drawing policy aren't as separated as they could be.
- `shapes/` mixes authored shape identity with Canvas2D-specific draw behavior. A stricter split between declarative shape definitions and renderer-specific drawers would make reuse easier.

The current structure keeps React/app state away from the Canvas2D hot path, but future work would move more rendering policy out of the main loop and make shape definitions less coupled to the Canvas2D renderer.

<br>

### Navigation

- [EngineHost.tsx](EngineHost.tsx)
- [Host Definitions](multi-canvas-setup)
- [Scene Rules](scene-rules)
- [Scene Logic](scene-logic)
- [Runtime Engine](runtime)
- [Render Passes](runtime/render/passes)
- [Shapes](shapes)
