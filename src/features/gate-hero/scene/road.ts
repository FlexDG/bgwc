import { fitLens, poses, type Lens, type Rect } from "./framing";
import { KERB, STREET_Y } from "./measures";

/** The painted line along the road, in metres. One dash always lies straight in front of the building. */
export const laneLine = { width: 0.17, dash: 2, gap: 2.2 } as const;

/** One picture of the surface covers this many metres. */
export const TILE = 7;

/** Closer to the camera than this the line would lie at the visitor's feet. */
const NEAREST = 13.3;
/** The letters are a little smaller than the box around them. */
const AIR = { top: 0.06, bottom: 0.1 };

/** The place on the road that shows up at a height on the screen, seen from the front gate. */
function roadAt(y: number, { scale, cy }: Lens): number {
  const { position, target } = poses.front;
  const [rise, ahead] = [target[1] - position[1], target[2] - position[2]];
  const down = (y - cy) / scale;
  const drop = rise + down * ahead;
  return position[2] + ((STREET_Y - position[1]) / drop) * (ahead - down * rise);
}

/**
 * How far out the line runs. It has to miss the text of the front gate, or it strikes the wordmark through: below the
 * wordmark where it is one line, between the kerb and the wordmark on a phone. `times`: where the service times begin.
 */
export function laneFor(frame: Rect, wordmark: Rect, times: number): number {
  const lens = fitLens(poses.front, frame);
  const { y, height } = wordmark;
  const below = roadAt((y + height * (1 - AIR.bottom) + times) / 2, lens);
  if (below < NEAREST) return below;
  return Math.max(KERB + 0.5, (KERB + roadAt(y + height * AIR.top, lens)) / 2);
}
