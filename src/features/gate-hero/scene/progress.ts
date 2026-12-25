/** Written by the scroll timeline, read by the scene every frame. Plain numbers from 0 to 1, no React state. */
export type GateProgress = {
  /** three-quarter view to straight on */
  orbit: number;
  /** the lanterns come up, one after the other */
  path: number;
  /** straight on to the doorway */
  dolly: number;
  gate: number;
  doors: number;
  /** the opening onto the page behind, doorway to full screen */
  white: number;
  /** Not a progress: how far out on the road the lane line runs, in metres. Depends on the screen (road.ts). */
  lane: number;
};

export const startProgress = (): GateProgress => ({ orbit: 0, path: 0, dolly: 0, gate: 0, doors: 0, white: 0, lane: 10.4 });
