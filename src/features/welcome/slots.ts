type Slot = {
  /** Where it floats beside the statement, measured from the top of the text. */
  className: string;
  /** Degrees. */
  tilt: number;
  /** Pixels it moves up while the sentence fills. They differ, so the group feels loose. */
  drift: number;
  /** How far down the screen its card is when the photo has come down, and when it has also moved across. */
  landing: { down: number; across: number };
};

const upper = { down: 0.56, across: 0.42 };
/** Down sooner, so that these three stay clear of the cards above their own. */
const lower = { down: 0.95, across: 0.6 };

/**
 * Places of the five photos around the statement, in the order of the cards they belong to. Positions, sizes and tilts
 * come from the reference at 1440 x 900 (docs/landing.md) and grow with the screen, so the photos never touch.
 */
export const slots: readonly Slot[] = [
  { className: "-top-[5.8vw] left-0 w-[19vw] aspect-[516/300]", tilt: -7, drift: 14, landing: upper },
  { className: "-top-[6.7vw] right-[1vw] w-[20vw] aspect-[516/300]", tilt: 8, drift: 18, landing: upper },
  { className: "top-[min(13.2vw,21svh)] left-[3vw] w-[16vw] aspect-[318/300]", tilt: -2, drift: 26, landing: lower },
  { className: "top-[min(7.5vw,12svh)] right-[6vw] w-[14vw] aspect-[318/300]", tilt: 3, drift: 12, landing: lower },
  { className: "top-[min(22.4vw,36svh)] right-[2.5vw] w-[15vw] aspect-[318/300]", tilt: -2, drift: 24, landing: lower },
];
