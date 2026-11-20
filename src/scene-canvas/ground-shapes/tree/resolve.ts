// src/scene-canvas/ground-shapes/tree/resolve.ts

import { shapeHash32 } from "../../modifiers/index";
import type { GridMetrics } from "../../grid-layout/gridMetrics";
import type { PlacedItem } from "../../scene-logic/types";
import { horizonRow } from "../resolve";
import type { LoneTreePayload, LoneTreeSpec } from "./types";

export function resolveLoneTrees(
  trees: readonly LoneTreeSpec[] | undefined,
  metrics: GridMetrics | undefined,
  canvasW: number
): PlacedItem[] {
  if (!trees?.length || !metrics || metrics.rowHeights.length < 1) return [];

  const h0 = horizonRow(metrics.rowHeights);
  const lastRow = metrics.rowHeights.length - 1;

  return trees.flatMap((tree) => {
    if (!(tree.size > 0)) return [];

    const row = h0 + tree.at.y;
    const payload: LoneTreePayload = {
      id: tree.id,
      at: { x: tree.at.x * canvasW, row },
      size: tree.size,
      variant: tree.variant ?? "straight",
      colors: tree.colors,
      darkColors: tree.darkColors ?? tree.colors,
      sway: tree.sway,
      seed: tree.seed ?? shapeHash32(tree.id),
    };

    const sortRow = tree.sortY !== undefined ? h0 + tree.sortY : row;
    const depthRow = Math.max(0, Math.min(lastRow, Math.floor(sortRow)));

    return [{
      id: `loneTree|${tree.id}`,
      shape: "loneTree" as const,
      x: payload.at.x,
      y: metrics.rowOffsetY[depthRow] ?? 0,
      footprint: { r0: depthRow, c0: 0, w: 1, h: 1 },
      payload,
      sortBias: (tree.order ?? 0) * 0.01,
    }];
  });
}
