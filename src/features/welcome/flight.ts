/** Centre and width of something on the page, in page pixels. */
export type Place = { x: number; y: number; width: number };

export type Flight = { slot: Place; card: Place; tilt: number; drift: number; landing: { down: number; across: number } };

/** Scroll positions of the whole movement, and the height of the screen. */
export type Course = {
  /** The statement stands still from here ... */
  holdFrom: number;
  /** ... to here. */
  holdTo: number;
  /** The photos set off for their cards. */
  leave: number;
  view: number;
};

/** The sideways way starts this far into the flight. It also ends later, and that bends the path into a curve. */
const SIDEWAYS = 0.24;
/** They are this much smaller when the doorway opens, and grow while the sentence fills. */
const SMALL = 0.86;

const clamp = (value: number) => Math.min(1, Math.max(0, value));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (t: number) => (1 - Math.cos(Math.PI * t)) / 2;

/**
 * Where a photo is at a scroll position, as a transform on its place in the card. It depends on nothing but the
 * scroll, so it runs backwards the same way.
 */
export function flightAt(scroll: number, { slot, card, tilt, drift, landing }: Flight, { holdFrom, holdTo, leave, view }: Course) {
  const held = clamp((scroll - holdFrom) / Math.max(1, holdTo - holdFrom));
  // Beside the text it keeps its place on the screen, also after the statement has moved on.
  const seat = slot.y + Math.max(0, scroll - holdFrom) + drift * (1 - 2 * held);
  const size = (slot.width / card.width) * mix(SMALL, 1, held);

  const land = Math.max(leave + 1, card.y - view * landing.down);
  const down = ease(clamp((scroll - leave) / (land - leave)));
  const setOff = mix(leave, land, SIDEWAYS);
  const across = ease(clamp((scroll - setOff) / (card.y - view * landing.across - setOff)));

  return {
    x: mix(slot.x, card.x, across) - card.x,
    y: mix(seat, card.y, down) - card.y,
    scale: mix(size, 1, down),
    rotation: tilt * (1 - down),
  };
}
