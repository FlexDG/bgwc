import type { Cutout } from "./cutout";
import { doorway } from "./measures";

// The sprite sheet: two blocks of ten frames side by side, seventeen rows. A row is one person seen from one side.
const COLUMNS = 20;
const ROWS = 17;
const FRAMES = 10;
const SIZE = [1.03, 1.96] as const;
/** Metres of empty picture under the shoes. Everybody stands this much lower, or they would hover. */
export const FEET = 0.05;

/** `angles`: which way the person faces in each row, in degrees from "looking at you", turning to their left. */
type Sheet = { block: 0 | 1; row: number; angles: readonly number[] };
const fromLeft = [45, 67.5, 90, 112.5, 135, 157.5, 180];
const fromRight = [135, 157.5, 180, 202.5, 225, 247.5, 270];

export type Walker = Sheet & {
  /** Which end of the pavement they come from. */
  side: -1 | 1;
  /** Seconds for two steps, and the metres they cover. */
  step: number;
  stride: number;
  lane: number;
  z: number;
  /** Seconds they are ahead at the start. */
  ahead: number;
};

export const walkers: Walker[] = [
  { block: 0, row: 0, angles: fromLeft, side: -1, step: 1.4, stride: 1.27, lane: -1.8, z: 2.3, ahead: 15.6 },
  { block: 0, row: 7, angles: fromRight, side: 1, step: 1.2, stride: 1.21, lane: -1.3, z: 2.38, ahead: 9 },
  { block: 1, row: 0, angles: fromLeft, side: -1, step: 1.567, stride: 1.09, lane: -1.55, z: 2.34, ahead: 3.4 },
];

type Friend = Sheet & { x: number; z: number; pace: number };
/**
 * Two pairs in conversation at the fence, out of the way of whoever comes along the pavement. A person is a flat
 * picture that turns with the camera, so they need room all round: tests/unit/footing.test.ts checks every angle.
 */
export const friends: Friend[] = [
  { block: 0, row: 14, angles: [62, 42, 22], x: -5.35, z: 1.8, pace: 7 },
  { block: 1, row: 7, angles: [-78, -98, -118], x: -4.45, z: 1.8, pace: 6 },
  { block: 1, row: 10, angles: [55, 35, 15], x: 6.1, z: 1.85, pace: 6.5 },
  { block: 1, row: 13, angles: [-85, -105, -125], x: 6.86, z: 1.9, pace: 7 },
];

export const LOOP = 27;
const START = 17;
const TURN = 0.8;
const INSIDE = doorway.z - 0.95;
const corner = (TURN * Math.PI) / 2;

const pathLength = ({ side, lane, z }: Walker) => Math.abs(side * START - lane) - TURN + corner + (z - TURN - INSIDE);
const travelled = (walker: Walker, time: number) => (((time + walker.ahead) % LOOP) * walker.stride) / walker.step;

/** Along the pavement, round the corner, straight in through the door. `facing` is in degrees, 180 is towards the door. */
export function walkerAt(walker: Walker, time: number) {
  const { side, lane, z } = walker;
  const along = Math.abs(side * START - lane) - TURN;
  const gone = travelled(walker, time);
  const sideways = side === -1 ? 90 : 270;
  if (gone < along) return { x: side * (START - gone), z, facing: sideways, gone };
  const round = Math.min(1, (gone - along) / corner) * (Math.PI / 2);
  const x = lane + side * TURN * (1 - Math.sin(round));
  const facing = sideways + ((180 - sideways) * round) / (Math.PI / 2);
  return { x, z: z - TURN * (1 - Math.cos(round)) - Math.max(0, gone - along - corner), facing, gone };
}

const ramp = (from: number, to: number, value: number) => Math.min(1, Math.max(0, (value - from) / (to - from)));

/** The doors open for whoever is about to go in, and close behind them. 0 is shut. */
export function welcome(time: number): number {
  const openings = walkers.map((walker) => {
    const left = pathLength(walker) - travelled(walker, time);
    return ramp(3.3, 2, left) * ramp(-1.7, -0.4, left);
  });
  const most = Math.max(...openings);
  return most * most * (3 - 2 * most);
}

function cellFor({ block, row, angles }: Sheet, facing: number, azimuth: number, frame: number): Cutout["cell"] {
  const off = (angle: number) => Math.abs(((facing - azimuth - angle + 540) % 360) - 180);
  const nearest = angles.reduce((best, angle, index) => (off(angle) < off(angles[best] ?? 0) ? index : best), 0);
  return [(block * FRAMES + frame) / COLUMNS, (row + nearest) / ROWS, 1 / COLUMNS, 1 / ROWS];
}

type Eye = { x: number; z: number };
const azimuthFrom = (eye: Eye, x: number, z: number) => (Math.atan2(eye.x - x, eye.z - z) * 180) / Math.PI;

export const crowd = walkers.length + friends.length;

/** Everybody at one moment, as seen by `eye`. `presence` fades them away when the camera needs the path. */
export function peopleAt(time: number, eye: Eye, presence: number): Cutout[] {
  const walking = walkers.map((walker): Cutout => {
    const { x, z, facing, gone } = walkerAt(walker, time);
    const frame = Math.floor(((gone / walker.stride) % 1) * FRAMES);
    // Out of the dusk at the start, into the light behind the door at the end.
    const seen = ramp(0, 2.5, gone) * ramp(INSIDE, doorway.z + 0.1, z);
    const light = 0.75 + 0.5 * ramp(9, 2, Math.abs(x - walker.lane));
    return { at: [x, -FEET, z], size: SIZE, cell: cellFor(walker, facing, azimuthFrom(eye, x, z), frame), tint: [light, light, light, seen * presence] };
  });
  const talking = friends.map((friend): Cutout => {
    const beat = Math.floor(time * friend.pace) % (FRAMES * 2 - 2);
    const frame = beat < FRAMES ? beat : FRAMES * 2 - 2 - beat;
    const [first = 0] = friend.angles;
    return { at: [friend.x, -FEET, friend.z], size: SIZE, cell: cellFor(friend, first, azimuthFrom(eye, friend.x, friend.z), frame), tint: [1.15, 1.1, 1, presence] };
  });
  return [...walking, ...talking].sort((a, b) => a.at[2] - b.at[2]);
}
