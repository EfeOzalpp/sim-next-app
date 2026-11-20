// src/scene-canvas/ground-shapes/shared/geometry.ts

import type { ResolvedGroundPoint } from "../types";

export interface Bounds {
  left: number;
  right: number;
  top: number;
  bottom: number;
}

export interface Pt {
  x: number;
  y: number;
}

interface Px {
  x: number;
  y: number;
  c: Pt | null;
  round: number;
}

export const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export function rowToY(row: number, rowOffsetY: number[], rowHeights: number[]) {
  const last = rowHeights.length - 1;
  const i = Math.max(0, Math.min(last, Math.floor(row)));
  const frac = row - i;
  return (rowOffsetY[i] ?? 0) + frac * (rowHeights[i] ?? 0);
}

export function horizonY(rowOffsetY: number[], rowHeights: number[]) {
  const row = rowHeights.indexOf(Math.min(...rowHeights));
  return rowOffsetY[Math.max(0, row)] ?? 0;
}

// The arc for a rounded corner: it leaves the incoming edge at `a` and joins the outgoing edge at `b`,
// with the corner itself as the control, so both joins stay tangent.
function cornerCut(px: readonly Px[], i: number): { a: Pt; b: Pt } | null {
  const n = px.length;
  const pt = px[i];
  const next = px[(i + 1) % n];
  if (pt.round <= 0 || pt.c || next.c || n < 3) return null;
  const prev = px[(i - 1 + n) % n];
  const inX = prev.x - pt.x;
  const inY = prev.y - pt.y;
  const outX = next.x - pt.x;
  const outY = next.y - pt.y;
  const inLen = Math.hypot(inX, inY);
  const outLen = Math.hypot(outX, outY);
  if (inLen < 1e-6 || outLen < 1e-6) return null;
  // An edge shared with another rounded corner is split between the two, so the arcs never overlap.
  const inShare = prev.round > 0 && !pt.c ? 0.5 : 1;
  const outShare = next.round > 0 && !next.c ? 0.5 : 1;
  const d = clamp01(pt.round) * Math.min(inLen * inShare, outLen * outShare);
  return {
    a: { x: pt.x + (inX / inLen) * d, y: pt.y + (inY / inLen) * d },
    b: { x: pt.x + (outX / outLen) * d, y: pt.y + (outY / outLen) * d },
  };
}

// Tangent continuity at px[i], solved in screen pixels where row heights are uneven.
function smoothJoin(px: Px[], i: number) {
  const n = px.length;
  const pt = px[i];
  const prev = px[(i - 1 + n) % n];
  const next = px[(i + 1) % n];
  const unit = (dx: number, dy: number) => {
    const len = Math.hypot(dx, dy);
    return len < 1e-6 ? null : { x: dx / len, y: dy / len };
  };
  if (next.c) {
    const from = pt.c ?? prev;
    const dir = unit(pt.x - from.x, pt.y - from.y);
    if (!dir) return;
    const along = (next.c.x - pt.x) * dir.x + (next.c.y - pt.y) * dir.y;
    const d = along > 1 ? along : Math.hypot(next.x - pt.x, next.y - pt.y) / 3;
    next.c = { x: pt.x + dir.x * d, y: pt.y + dir.y * d };
  } else if (pt.c) {
    const dir = unit(next.x - pt.x, next.y - pt.y);
    if (!dir) return;
    const back = -((pt.c.x - pt.x) * dir.x + (pt.c.y - pt.y) * dir.y);
    const d = back > 1 ? back : Math.hypot(pt.x - prev.x, pt.y - prev.y) / 3;
    pt.c = { x: pt.x - dir.x * d, y: pt.y - dir.y * d };
  }
}

export interface Outline {
  bounds: Bounds;
  // Replays the outline into a Path2D or a canvas context.
  trace: (out: CanvasPath) => void;
}

// Projects a resolved path into screen pixels, then applies `smooth` joins and `round` corners.
export function buildOutline(path: readonly ResolvedGroundPoint[], y: (row: number) => number): Outline {
  const px: Px[] = path.map((pt) => ({
    x: pt.x,
    y: y(pt.row),
    c: pt.curve ? { x: pt.curve.x, y: y(pt.curve.row) } : null,
    round: pt.round ?? 0,
  }));
  path.forEach((pt, i) => {
    if (pt.smooth) smoothJoin(px, i);
  });

  const bounds: Bounds = { left: Infinity, right: -Infinity, top: Infinity, bottom: -Infinity };
  for (const pt of px) {
    // A quadratic stays inside the hull of its end points and control, so the control bounds it too.
    for (const q of pt.c ? [pt, pt.c] : [pt]) {
      bounds.left = Math.min(bounds.left, q.x);
      bounds.right = Math.max(bounds.right, q.x);
      bounds.top = Math.min(bounds.top, q.y);
      bounds.bottom = Math.max(bounds.bottom, q.y);
    }
  }

  const cuts = px.map((_, i) => cornerCut(px, i));
  const first = cuts[0];
  const trace = (out: CanvasPath) => {
    if (first) out.moveTo(first.b.x, first.b.y);
    else out.moveTo(px[0].x, px[0].y);
    for (let i = 1; i < px.length; i++) {
      const pt = px[i];
      const cut = cuts[i];
      if (pt.c) out.quadraticCurveTo(pt.c.x, pt.c.y, pt.x, pt.y);
      else if (cut) {
        out.lineTo(cut.a.x, cut.a.y);
        out.quadraticCurveTo(pt.x, pt.y, cut.b.x, cut.b.y);
      } else out.lineTo(pt.x, pt.y);
    }
    if (first) {
      out.lineTo(first.a.x, first.a.y);
      out.quadraticCurveTo(px[0].x, px[0].y, first.b.x, first.b.y);
    }
    out.closePath();
  };
  return { bounds, trace };
}

// Traces an open line with `curve` and `smooth` joins. Optional rounding matches the ground outline.
export function traceOpenPath(path: readonly ResolvedGroundPoint[], y: (row: number) => number, out: Pick<CanvasPath, "moveTo" | "lineTo" | "quadraticCurveTo">, roundCorners = false) {
  if (path.length < 2) return;
  const px: Px[] = path.map((pt) => ({
    x: pt.x,
    y: y(pt.row),
    c: pt.curve ? { x: pt.curve.x, y: y(pt.curve.row) } : null,
    round: roundCorners ? pt.round ?? 0 : 0,
  }));
  path.forEach((pt, i) => {
    if (pt.smooth && i > 0 && i < path.length - 1) smoothJoin(px, i);
  });
  const cuts = px.map((_, i) => roundCorners && i > 0 && i < px.length - 1 ? cornerCut(px, i) : null);
  out.moveTo(px[0].x, px[0].y);
  for (let i = 1; i < px.length; i++) {
    const pt = px[i];
    const cut = cuts[i];
    if (pt.c) out.quadraticCurveTo(pt.c.x, pt.c.y, pt.x, pt.y);
    else if (cut) {
      out.lineTo(cut.a.x, cut.a.y);
      out.quadraticCurveTo(pt.x, pt.y, cut.b.x, cut.b.y);
    }
    else out.lineTo(pt.x, pt.y);
  }
}
