// src/scene-canvas/runtime/shape-adapter/registry.ts

import type { PLike } from "../p/makeP";
import type { EngineFieldItem } from "../engine/field";
import type { RuntimeShapeOptions } from "./types";
import type { ShapeRenderPass } from "../../modifiers/index";

import { SHAPE_RENDER_PASSES, drawSun, drawTree } from "../../shapes/index";
import { drawGroundLayer, type GroundLayerPayload } from "../../ground-shapes";
import { drawLoneTreeItem, type LoneTreePayload } from "../../ground-shapes/tree";

export interface DrawFn {
  (p: PLike, it: EngineFieldItem, rEff: number, opts: RuntimeShapeOptions): void;
  supportedRenderPasses?: ReadonlySet<ShapeRenderPass>;
}

function withCatalogPasses(shape: string, draw: DrawFn): DrawFn {
  const passes = SHAPE_RENDER_PASSES[shape] ?? [];
  draw.supportedRenderPasses = new Set(["color", ...passes]);
  return draw;
}

export function supportsShapeRenderPass(draw: DrawFn, pass: ShapeRenderPass): boolean {
  return pass === "color" || draw.supportedRenderPasses?.has(pass) === true;
}

export function shapeRegistrySupportsRenderPass(
  registry: ShapeRegistry,
  shape: string,
  pass: ShapeRenderPass
): boolean {
  const draw = registry.get(shape);
  return draw ? supportsShapeRenderPass(draw, pass) : false;
}

export function createRegistry(entries: Record<string, DrawFn>) {
  return new Map<string, DrawFn>(Object.entries(entries));
}

export type ShapeRegistry = ReturnType<typeof createRegistry>;

export interface RuntimeShapeServices {
  registry: ShapeRegistry;
}

export function createDefaultShapeRegistry(): ShapeRegistry {
  return createRegistry({
    sun: withCatalogPasses("sun", (p2, it, rEff, opts) => { drawSun(p2, it.x, it.y, rEff, opts); }),
    groundLayer: withCatalogPasses("groundLayer", (p2, it, _rEff, opts) => {
      if (it.payload) drawGroundLayer(p2, it.payload as GroundLayerPayload, opts);
    }),
    tree: withCatalogPasses("tree", (p2, it, rEff, opts) => { drawTree(p2, it.x, it.y, rEff, opts); }),
    loneTree: withCatalogPasses("loneTree", (p2, it, _rEff, opts) => {
      if (it.payload) drawLoneTreeItem(p2, it.payload as LoneTreePayload, opts);
    }),
  });
}
