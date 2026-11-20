import type {
  BackgroundAnchorContext,
  BackgroundSpec,
} from "../../../../scene-rules/backgrounds";
import { drawBgShape, type BgShapeSpec } from "../../../../bg-shapes";
import { groundOpacityAt } from "../../../../ground-shapes/shared/opacity-cycle";
import type { PLike } from "../../../p/makeP";
import {
  clearOffscreenEntry,
  createOffscreenCache,
  drawCanvasLayer,
  getOrCreateCanvasLayer,
} from "../../cache/offscreenCache";
import { backgroundAnchorCacheKey } from "./anchors";

type ShapeGroup = {
  cache: ReturnType<typeof createOffscreenCache>;
  key: string;
  shapes: BgShapeSpec[];
  cycle?: BgShapeSpec["opacityCycle"];
};

// Contiguous static shapes share a bitmap. A timed shape gets its own bitmap,
// preserving painter order without rebaking its neighbors as opacity changes.
export function createBgShapesCache() {
  let groups: ShapeGroup[] = [];
  let lastSpec: BackgroundSpec | null = null;
  const clear = () => {
    for (const group of groups) group.cache.clear();
    groups = [];
    lastSpec = null;
  };
  const drawBgShapesCached = function (
    p: PLike,
    spec: BackgroundSpec | null,
    anchors?: BackgroundAnchorContext,
    compositeAlpha = 1
  ) {
    if (!spec?.shapes?.length) return;
    if (spec !== lastSpec) {
      clear();
      for (const shape of spec.shapes) {
        const previous = groups[groups.length - 1];
        if (!shape.opacityCycle && previous && !previous.cycle) previous.shapes.push(shape);
        else groups.push({ cache: createOffscreenCache(), key: "", shapes: [shape], cycle: shape.opacityCycle });
      }
      lastSpec = spec;
    }
    const key = [String(p.width), String(p.height), backgroundAnchorCacheKey(anchors)].join("|");
    for (const group of groups) {
      const { entry, targetChanged } = getOrCreateCanvasLayer(group.cache, p);
      if (targetChanged) group.key = "";
      if (key !== group.key) {
        clearOffscreenEntry(entry);
        const w = entry.bounds.w, h = entry.bounds.h;
        const horizonY = h * (anchors?.visualHorizonK ?? 0.5);
        for (const shape of group.shapes) drawBgShape({ ctx: entry.ctx, w, h, horizonY }, shape);
        group.key = key;
      }
      const alpha = group.cycle ? groundOpacityAt(group.cycle, p.millis() / 1000) : 1;
      drawCanvasLayer(p, entry, compositeAlpha * alpha);
    }
  };
  return Object.assign(drawBgShapesCached, { clear });
}
