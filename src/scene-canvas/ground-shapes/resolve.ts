// src/scene-canvas/ground-shapes/resolve.ts

import type { GridMetrics } from "../grid-layout/gridMetrics";
import type { PlacedItem } from "../scene-logic/types";
import type { GroundBlowingSnowSpec, GroundFade, GroundFarForestSpec, GroundLayerPayload, GroundPuffSpec, ResolvedBlowingSnow, GroundRippleSpec, ResolvedPuff, ResolvedRipple, GroundLayerSpec, GroundLineFade, GroundPoint, GroundShadowSpot, ResolvedGroundPoint, ResolvedFarForest, ResolvedLineFade, ResolvedShadowSpot } from "./types";

function horizonRow(rowHeights: number[]) {
  if (rowHeights.length < 1) return 0;
  return rowHeights.indexOf(Math.min(...rowHeights));
}

// Authored points to canvas x and absolute grid rows; `curve: "smooth"` mirrors the previous control.
function resolvePoints(points: readonly GroundPoint[], canvasW: number, h0: number): ResolvedGroundPoint[] {
  const path: ResolvedGroundPoint[] = [];
  points.forEach((pt, i) => {
    const resolved: ResolvedGroundPoint = { x: pt.x * canvasW, row: h0 + pt.y, round: pt.round, smooth: pt.smooth };
    if (pt.curve === "smooth") {
      const prev = path[i - 1];
      if (prev) {
        const prevControl = prev.curve ?? path[i - 2] ?? prev;
        resolved.curve = { x: 2 * prev.x - prevControl.x, row: 2 * prev.row - prevControl.row };
      }
    } else if (pt.curve) {
      resolved.curve = { x: pt.curve.x * canvasW, row: h0 + pt.curve.y };
    }
    path.push(resolved);
  });
  return path;
}

function resolveShadow(spot: GroundShadowSpot, canvasW: number, h0: number): ResolvedShadowSpot {
  if ("path" in spot) {
    const pct = (v: number) => v / 100;
    return {
      kind: "stroke",
      path: resolvePoints(spot.path, canvasW, h0),
      height: pct(spot.height ?? 3),
      profile: spot.profile?.length
        ? [...spot.profile]
            .sort((a, b) => a.k - b.k)
            .map((a) => ({ k: a.k, height: a.height !== undefined ? pct(a.height) : undefined, blur: a.blur !== undefined ? pct(a.blur) : undefined, strength: a.strength }))
        : undefined,
      blur: spot.blur !== undefined ? pct(spot.blur) : undefined,
      round: typeof spot.round === "number" ? { start: spot.round, end: spot.round } : spot.round,
      strength:
        typeof spot.strength === "object"
          ? { start: spot.strength.start ?? 0.5, end: spot.strength.end ?? 0.5 }
          : { start: spot.strength ?? 0.5, end: spot.strength ?? 0.5 },
      within: spot.within,
      flat: spot.flat === true,
    };
  }
  return {
    kind: "box",
    left: Math.min(spot.from.x, spot.to.x) * canvasW,
    right: Math.max(spot.from.x, spot.to.x) * canvasW,
    topRow: h0 + Math.min(spot.from.y, spot.to.y),
    bottomRow: h0 + Math.max(spot.from.y, spot.to.y),
    strength: spot.strength ?? 0.5,
    extendPx: (spot.extend ?? 0.2) * canvasW,
    anchor: spot.anchor ?? "bottom",
  };
}

function resolveFade(fade: GroundFade | GroundLineFade, canvasW: number, h0: number): GroundFade | ResolvedLineFade {
  if (!("from" in fade)) return fade;
  return {
    ...fade,
    from: { x: fade.from.x * canvasW, row: h0 + fade.from.y },
    to: { x: fade.to.x * canvasW, row: h0 + fade.to.y },
  };
}

function resolveFarForest(forest: GroundFarForestSpec, canvasW: number, h0: number): ResolvedFarForest {
  const { from, to, stops = [] } = forest.line;
  const at = (k: number, h: number) => ({
    x: (from.x + (to.x - from.x) * k) * canvasW,
    row: h0 + from.y + (to.y - from.y) * k - h,
  });
  const inner = [...stops].filter((s) => s.k > 0 && s.k < 1).sort((a, b) => a.k - b.k);
  const startHeight = stops.find((s) => s.k === 0)?.h ?? 0;
  const endHeight = stops.find((s) => s.k === 1)?.h ?? 0;
  return {
    line: [at(0, startHeight), ...inner.map((s) => at(s.k, s.h)), at(1, endHeight)],
    count: forest.count,
    seed: forest.seed ?? 0,
    trees: forest.trees ?? "far",
    depth: Math.max(0, Math.min(10, forest.depth ?? 0)),
    size: forest.size,
  };
}

const RIPPLE_DEFAULTS = {
  color: { r: 255, g: 255, b: 255 },
  darkColor: { r: 176, g: 194, b: 236 },
};

function resolveRipple(ripple: GroundRippleSpec, canvasW: number, h0: number): ResolvedRipple {
  return {
    path: resolvePoints(ripple.path, canvasW, h0),
    side: ripple.side ?? "both",
    reach: ripple.reach ?? 2,
    lines: Math.max(1, Math.round(ripple.lines ?? 3)),
    period: Math.max(0.5, (ripple.period ?? 7) / Math.max(0.05, ripple.speed ?? 1)),
    dash: ripple.dash ?? [0.035, 0.03],
    width: ripple.width ?? 0.35,
    color: ripple.color ?? RIPPLE_DEFAULTS.color,
    darkColor: ripple.darkColor ?? RIPPLE_DEFAULTS.darkColor,
    alpha: ripple.alpha ?? 0.5,
    seed: ripple.seed ?? 0,
  };
}

function resolvePuff(puff: GroundPuffSpec, canvasW: number, h0: number): ResolvedPuff {
  return {
    path: resolvePoints(puff.path, canvasW, h0),
    side: puff.side ?? "both",
    count: Math.max(1, Math.round(puff.count ?? 12)),
    life: Math.max(0.3, (puff.life ?? 3) / Math.max(0.05, puff.speed ?? 1)),
    drift: puff.drift ?? 0.4,
    size: puff.size ?? [0.12, 0.3],
    color: puff.color ?? RIPPLE_DEFAULTS.color,
    darkColor: puff.darkColor ?? RIPPLE_DEFAULTS.darkColor,
    alpha: puff.alpha ?? 0.7,
    seed: puff.seed ?? 0,
  };
}

function resolveBlowingSnow(snow: GroundBlowingSnowSpec, canvasW: number, h0: number): ResolvedBlowingSnow {
  const at = (pt: { x: number; y: number }) => ({ x: pt.x * canvasW, row: h0 + pt.y });
  const color = snow.color ?? { r: 255, g: 255, b: 255 };
  const darkColor = snow.darkColor ?? { r: 222, g: 230, b: 250 };
  return {
    from: at(snow.from),
    to: at(snow.to),
    curve: snow.curve ? at(snow.curve) : undefined,
    curveJitter: snow.curveJitter ?? 0.06,
    count: Math.max(1, Math.round(snow.count ?? 24)),
    life: Math.max(0.3, (snow.life ?? 2.2) / Math.max(0.05, snow.speed ?? 1)),
    spread: snow.spread ?? [0.004, 0.08],
    size: snow.size ?? [0.15, 1.4],
    gust: snow.gust,
    bursts: snow.bursts,
    haze: snow.haze ?? 0.35,
    particles: snow.particles !== false,
    hazeSize: snow.hazeSize ?? [0.06, 0.24],
    hazeColor: snow.hazeColor ?? color,
    darkHazeColor: snow.darkHazeColor ?? snow.hazeColor ?? darkColor,
    flakeFrom: snow.flakeFrom ?? 0.55,
    stick: snow.stick ? { ...snow.stick, scatter: snow.stick.scatter ?? 0.15 } : undefined,
    sway: snow.sway ?? 0.04,
    fromColor: snow.fromColor ?? color,
    darkFromColor: snow.darkFromColor ?? snow.fromColor ?? darkColor,
    color,
    darkColor,
    alpha: snow.alpha ?? 0.55,
    seed: snow.seed ?? 0,
  };
}

// Turns authored ground layers into field items whose sort tile is the ridge (highest) row.
export function resolveGroundLayers(
  layers: readonly GroundLayerSpec[] | undefined,
  metrics: GridMetrics | undefined,
  canvasW: number
): PlacedItem[] {
  if (!layers?.length || !metrics || metrics.rowHeights.length < 1) return [];

  const h0 = horizonRow(metrics.rowHeights);
  const lastRow = metrics.rowHeights.length - 1;

  return layers.flatMap((layer) => {
    // A layer that only carries animated effects needs no outline.
    const liveOnly =
      layer.path.length === 0 &&
      ((layer.ripples?.length ?? 0) > 0 || (layer.puffs?.length ?? 0) > 0 || (layer.blowingSnow?.length ?? 0) > 0 || (layer.haze?.length ?? 0) > 0);
    if (layer.path.length < 3 && !liveOnly) return [];

    const path = resolvePoints(layer.path, canvasW, h0);

    const ridge = path.length > 0 ? path.reduce((top, pt) => (pt.row < top.row ? pt : top), path[0]) : { x: 0, row: h0 };
    // Depth is read from row height, and sky rows grow taller going up, so a ridge above the horizon would
    // sort as near. It sorts at the horizon instead.
    const sortRow = layer.sortY !== undefined ? h0 + layer.sortY : Math.max(h0, ridge.row);
    const ridgeRow = Math.max(0, Math.min(lastRow, Math.floor(sortRow)));
    const payload: GroundLayerPayload = { id: layer.id, path, fill: layer.fill, darkFill: layer.darkFill,
      farForest: layer.farForest
        ? ("line" in layer.farForest ? [layer.farForest] : layer.farForest)
            .map((forest) => resolveFarForest(forest, canvasW, h0))
        : undefined,
      ripples: layer.ripples?.map((r) => resolveRipple(r, canvasW, h0)),
      puffs: layer.puffs?.map((pf) => resolvePuff(pf, canvasW, h0)),
      blowingSnow: layer.blowingSnow?.map((s) => resolveBlowingSnow(s, canvasW, h0)),
      haze: layer.haze?.map((haze) => ({ ...haze, center: { x: haze.center.x * canvasW, row: h0 + haze.center.y } })),
      shade: layer.shade !== false, fades: (layer.fade === undefined ? [] : Array.isArray(layer.fade) ? layer.fade : [layer.fade]).map((f) => resolveFade(f, canvasW, h0)),
      blur: layer.blur ?? 0,
      plump: layer.plump ?? 0,
      occlusion: layer.occlusion,
      castShadow: layer.castShadow
        ? { ...layer.castShadow, untilRow: layer.castShadow.untilY !== undefined ? h0 + layer.castShadow.untilY : undefined }
        : undefined,
      shadows: (layer.shadows ?? []).map((spot) => resolveShadow(spot, canvasW, h0)),
      drops: (layer.drops ?? []).map((drop) => ({
        path: resolvePoints(drop.path, canvasW, h0),
        reach: drop.reach ?? 0,
        profile: drop.profile?.length
          ? [...drop.profile]
              .sort((a, b) => a.k - b.k)
              .map((s) => ({ k: s.k, reach: s.reach ?? drop.reach ?? 0, strength: s.strength ?? drop.strength ?? 0.5 }))
          : undefined,
        strength: drop.strength ?? 0.5,
        blur: drop.blur ?? 0.004,
      })),
    };

    return [{
      id: `groundLayer|${layer.id}`,
      shape: "groundLayer" as const,
      x: ridge.x,
      y: metrics.rowOffsetY[ridgeRow] ?? 0,
      footprint: { r0: ridgeRow, c0: 0, w: 1, h: 1 },
      payload,
      sortBias: -1 + (layer.order ?? 0) * 0.01,
    }];
  });
}
