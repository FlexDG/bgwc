import { poses, silhouette } from "./scene/framing";

/**
 * The opening view as a picture, for the first moment and for visitors without 3D. scripts/render-posters.mjs takes
 * them from the scene itself. `margin` is how far the picture goes on around the building, in building widths and
 * heights: far enough to fill the screen wherever the layout puts the building. `lane` is where the lane line usually
 * runs on such a screen, so that it stays where it is when the scene takes over.
 */
export const posters = {
  // Low and very wide windows need the most at the sides. tests/e2e/first-load.spec.ts goes through the sizes.
  wide: { margin: { left: 2.5, right: 1.15, top: 0.75, bottom: 0.9 }, lane: 11.8 },
  tall: { margin: { left: 0.45, right: 0.45, top: 2.1, bottom: 1.5 }, lane: 5.7 },
} as const;
export type PosterKind = keyof typeof posters;

const seen = silhouette(poses.threeQuarter);
/** Width of the building for a height of 1, in the opening view. */
export const buildingAspect = seen.width / seen.height;
