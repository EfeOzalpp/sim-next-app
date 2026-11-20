# Tree authoring

`draw-tree.ts` coordinates the passes. Geometry and snow coordinates live here:

| File | What to edit |
| --- | --- |
| `variants/mid-2.ts`, `mid-3.ts`, `mid-3-slim.ts`, `mid-4.ts`, `mid-small.ts`, `mid-3-small.ts` | Individual mid-tree proportions, trunk, tier positions, and snow anchors |
| `variants/far.ts` | Distant tree silhouettes and snow anchors |
| `variants/mid.ts` | Mid-tree selection list; keep its order to preserve seeded choices |
| `draw-snow.ts` | Snow-cap lower contour and shaded fold |
| `buried-canopy.ts` | Snow-bank cutouts, connecting snow, and the feathered ground drift |
| `draw-tier.ts` | Foliage silhouette and softened tips |
| `draw-trunk.ts` | Bark, bark snow, and buried trunk bases |
| `grounding.ts` | Contact shadows beneath trunks and low canopies |
| `index.ts` | Placement, depth colors, and which trees have buried canopies |
| `jitter.ts` | Seeded variation applied to the authored coordinates |

Variant `base`, `w`, and `h` are fractions of total tree height. Tiers draw bottom
to top. Snow anchors are relative to each tier: `(0, 0)` is the apex, `(-1, 1)`
and `(1, 1)` are its base corners. `apexX` is measured in tier half-widths.

The drawing helpers use `H` for total tree height in pixels and `half` for a tier's
half-width. In `buried-canopy.ts`, local `y: 0` is ground level, negative is above
the ground, and positive extends onto the snow. `index.ts` extends a trunkless
tree's lowest tier down to that level while preserving its apex.

Per-band `snowColor` and `darkSnowColor` are in
`scene-rules/placement-rules/effects/sim.ts` (relative to the scene-canvas root).
