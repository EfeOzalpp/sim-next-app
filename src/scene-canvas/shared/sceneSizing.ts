// Authoring aspect ratio confirmed as 1025:481. Only the ratio matters:
// authored shadow percentages retain their original appearance
// at any viewport with this ratio, not just at these exact pixel dimensions.
export const SCENE_REFERENCE_VIEWPORT = { width: 1025, height: 481 } as const;

// An equivalent reference height derived only from width, for grow:false shadows.
export function sceneSizeBasis(canvasWidth: number): number {
  return Math.max(0, canvasWidth) * SCENE_REFERENCE_VIEWPORT.height / SCENE_REFERENCE_VIEWPORT.width;
}

export function shadowSizeBasis(shadow: { grow?: boolean }, canvasWidth: number, canvasHeight: number): number {
  return shadow.grow === false ? sceneSizeBasis(canvasWidth) : canvasHeight;
}
