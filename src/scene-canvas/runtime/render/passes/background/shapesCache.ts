import type {
  BackgroundAnchorContext,
  BackgroundSpec,
} from "../../../../scene-rules/backgrounds";
import { drawBgShape } from "../../../../bg-shapes";
import type { PLike } from "../../../p/makeP";
import {
  clearOffscreenEntry,
  createOffscreenCache,
  drawCanvasLayer,
  getOrCreateCanvasLayer,
} from "../../cache/offscreenCache";
import { backgroundAnchorCacheKey } from "./anchors";

// Static background shapes get their own layer so animated stars can sit behind them.
export function createBgShapesCache() {
  const cache = createOffscreenCache();
  let cacheKey = "";
  let lastSpec: BackgroundSpec | null = null;

  const drawBgShapesCached = function drawBgShapesCached(
    p: PLike,
    spec: BackgroundSpec | null,
    anchors?: BackgroundAnchorContext,
    compositeAlpha = 1
  ) {
    if (!spec?.shapes?.length) return;

    const { entry, targetChanged } = getOrCreateCanvasLayer(cache, p);
    if (targetChanged) cacheKey = "";

    const key = [String(p.width), String(p.height), backgroundAnchorCacheKey(anchors)].join("|");

    if (key !== cacheKey || spec !== lastSpec) {
      clearOffscreenEntry(entry);
      const w = entry.bounds.w;
      const h = entry.bounds.h;
      const horizonY = h * (anchors?.visualHorizonK ?? 0.5);
      for (const shape of spec.shapes) {
        drawBgShape({ ctx: entry.ctx, w, h, horizonY }, shape);
      }
      cacheKey = key;
      lastSpec = spec;
    }

    drawCanvasLayer(p, entry, compositeAlpha);
  };

  return Object.assign(drawBgShapesCached, {
    clear() {
      cache.clear();
      cacheKey = "";
      lastSpec = null;
    },
  });
}
