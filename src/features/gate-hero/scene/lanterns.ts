import { box, type Box } from "./blueprint";
import { doorway, STREET_Y } from "./measures";

/** On the kerb edge, so whoever walks along the pavement passes behind them. */
const KERB_Z = 2.7;
/** From the far ends to the gate, which stays free. The two beside the gate are the last to light up. */
const places = [6.6, -7.2, 4.8, -5.6, 3, -4.1, 1.2] as const;

export const lanterns = places.map((x) => ({ x, z: KERB_Z }));
export const LANTERN_TOP = 0.29;

/** The dark frames. What glows inside them is in WelcomePath.tsx, because it changes with the scroll. */
export const lanternBoxes: Box[] = lanterns.flatMap(({ x, z }) => [
  box("steelBlack", [x - 0.08, x + 0.08], [0, 0.04], [z - 0.08, z + 0.08]),
  box("steelBlack", [x - 0.08, x + 0.08], [LANTERN_TOP - 0.04, LANTERN_TOP], [z - 0.08, z + 0.08]),
  ...[-0.069, 0.069].flatMap((dx) => [-0.069, 0.069].map((dz) => box("steelBlack", [x + dx - 0.011, x + dx + 0.011], [0.04, LANTERN_TOP - 0.04], [z + dz - 0.011, z + dz + 0.011]))),
]);

/** The ground that the light can reach. */
export const lit = { x: [-9, 8.4], z: [doorway.z, 5.2], y: Math.max(0, STREET_Y) + 0.016 } as const;

/** Lit from the start, but low. */
export const RESTING = 0.55;
/** How much of the way one lantern takes to come up. */
const RISE = 0.4;

/** Brightness of a lantern while `path` goes from 0 to 1: they come up one after the other, towards the gate. */
export function lanternLevel(index: number, path: number): number {
  const start = ((1 - RISE) * index) / (lanterns.length - 1);
  const t = Math.min(1, Math.max(0, (path - start) / RISE));
  return RESTING + (1 - RESTING) * t * t * (3 - 2 * t);
}
