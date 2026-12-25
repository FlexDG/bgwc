/** Every number of the gate sequence. Positions are fractions of the scroll; windows are fractions of a segment. */

/** Where one gesture comes to rest: three-quarter view, front gate, white page. */
export const stops = [0, 0.42, 1] as const;

/** Seconds for a whole transition when a gesture plays it. */
export const travel = { toFront: 2.5, toWhite: 3.2, shortest: 0.6 };

/** Under way at once, then a long settle. Everything the camera does follows this one curve. */
export const travelEase = (t: number) => 1 - (1 - t ** 1.5) ** 2.2;

type Window = readonly [from: number, to: number];

export const toFront = {
  copyOut: [0, 0.25],
  /** The camera turns for the whole way. That movement is the transition; the text only makes room for it. */
  camera: [0, 1],
  letters: [0.45, 0.9],
  /** The lanterns brighten towards the gate. */
  path: [0.5, 0.95],
  captions: [0.6, 1],
} satisfies Record<string, Window>;

export const toWhite = {
  frontOut: [0, 0.25],
  camera: [0.1, 0.8],
  gate: [0.2, 0.55],
  doors: [0.45, 0.7],
  /** The doorway grows until nothing of the stage is left. The Statement is already there, behind it. */
  opening: [0.62, 1],
  header: [0.93, 0.93],
} satisfies Record<string, Window>;

/** Rising order of the letters of "Beautiful Gate": nearly left to right, never quite. */
export const letterOrder = [1, 0, 3, 2, 5, 4, 7, 6, 8, 10, 9, 12, 11];

const between = (from: number, to: number, [a, b]: Window) => ({
  at: from + (to - from) * a,
  duration: (to - from) * (b - a),
});

export const inFront = (window: Window) => between(stops[0], stops[1], window);
export const inWhite = (window: Window) => between(stops[1], stops[2], window);

/** Which text layer is current. The others are inert. */
export function layerAt(progress: number): "a" | "b" | "white" {
  if (progress < inFront(toFront.letters).at) return "a";
  return progress < inWhite(toWhite.gate).at ? "b" : "white";
}

/** The front gate's text takes up no room on screen outside this stretch, so it never counts as a layout shift. */
export function frontIsOut(progress: number): boolean {
  const leaving = inWhite(toWhite.frontOut);
  return progress > inFront(toFront.letters).at && progress < leaving.at + leaving.duration;
}

/** The stop a gesture should travel to, or null when it is already resting or leaving the sequence. */
export function nextStop(progress: number, direction: number): number | null {
  const slack = 0.004;
  if (progress <= 0 || progress >= 1 || direction === 0) return null;
  const target =
    direction > 0 ? stops.find((stop) => stop > progress + slack) : stops.findLast((stop) => stop < progress - slack);
  return target ?? null;
}

export function travelTime(progress: number, stop: number): number {
  const full = Math.max(progress, stop) <= stops[1] ? travel.toFront : travel.toWhite;
  const length = Math.max(progress, stop) <= stops[1] ? stops[1] : stops[2] - stops[1];
  return Math.max(travel.shortest, (full * Math.abs(stop - progress)) / length);
}
