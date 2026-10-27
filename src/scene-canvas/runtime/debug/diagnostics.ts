// src/scene-canvas/runtime/debug/diagnostics.ts

import type { EngineFieldItem } from "../engine/field";

export function warnUnknownShape(item: EngineFieldItem) {
  if (process.env.NODE_ENV !== "production") console.warn("Unknown shape:", item.shape, item);
}

export function reportSchedulerTickError(id: string, err: unknown) {
  console.error(`[engine scheduler] tick failed for "${id}"`, err);
}
