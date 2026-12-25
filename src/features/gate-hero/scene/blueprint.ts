import { doorway, STREET_Y, type Span } from "./measures";

/**
 * The church in world units (about 100 photo pixels each), measured from docs/assets/facade-blueprint.json with
 * the photo's perspective removed: the raw numbers leave the left gates floating and shorter than the right.
 * x runs left to right, y up from the pavement, z towards the street. The facade is z = 0.
 */
export type Paint =
  | "wallBeige" | "wallShade" | "wallSand" | "stoneGrey" | "lightGrey" | "trimWhite" | "signWood" | "signSlat"
  | "steelBlack" | "glass" | "curtain" | "warmLight" | "warmWall" | "warmCeiling" | "planterStone" | "pavement" | "kerb"
  | "duskWall" | "duskRoof" | "duskWindow" | "duskPole" | "duskGround";
export type Box = { paint: Paint; x: Span; y: Span; z: Span };

export const box = (paint: Paint, x: Span, y: Span, z: Span): Box => ({ paint, x, y, z });

/** Evenly spaced thin boxes along one axis: slats, bars, fins and mullions. */
export function repeat(count: number, span: Span, size: number, make: (at: Span) => Box): Box[] {
  const step = count > 1 ? (span[1] - span[0] - size) / (count - 1) : 0;
  return Array.from({ length: count }, (_, i) => {
    const from = span[0] + i * step;
    return make([from, from + size]);
  });
}

export const GATE_TOP = 1.87;
export const FENCE_Z = 1.4;
export const gateMain = { x: [-3.62, 0.52] as Span, leaves: 4, slats: 16 };
export const sign = { x: [-1.36, 2.06] as Span, y: [2.42, 4.9] as Span, z: 0.12 };

function windowBoxes(x: Span, y: Span, panes: number, rows: number, light: Paint, wall = 0): Box[] {
  const bar = 0.055;
  return [
    box(light, x, y, [wall, wall + 0.02]),
    ...repeat(panes + 1, x, bar, (at) => box("trimWhite", at, y, [wall, wall + 0.06])),
    ...repeat(rows + 1, y, bar, (at) => box("trimWhite", x, at, [wall, wall + 0.06])),
  ];
}

/** A framed panel of horizontal slats: every gate leaf and fence. */
export function slatPanel(x: Span, y: Span, z: Span, slats: number): Box[] {
  const post = 0.06;
  return [
    box("steelBlack", [x[0], x[0] + post], y, z),
    box("steelBlack", [x[1] - post, x[1]], y, z),
    ...repeat(slats, y, 0.062, (at) => box("steelBlack", x, at, z)),
  ];
}

const masses: Box[] = [
  box("wallBeige", [-7.06, 4.73], [2.4, 4.95], [-5, 0]),
  box("wallBeige", [4.73, 7.04], [2.4, 4.95], [-5, 0]),
  box("wallShade", [-7.06, -1.36], [2.42, 2.68], [0, 0.02]),
  box("wallShade", [2.24, 4.66], [2.4, 2.92], [0, 0.02]),
  box("stoneGrey", [-7.06, 7.04], [4.95, 5.95], [-5, 0.02]),
  box("lightGrey", [-7.06, -3.79], [5.92, 7.5], [-0.3, 0.05]),
  box("lightGrey", [3.8, 7.04], [5.97, 7.82], [-3.2, 0.05]),
  // The side wall that comes forward on the left. Its outer face is not in the photo, so it stays plain.
  box("wallSand", [-7.24, -7.06], [0, 7.62], [-5, 1.18]),
  box("wallSand", [-7.24, -7.06], [0, 2.18], [1.18, 1.4]),
  box("wallBeige", [6.94, 7.04], [0, 2.4], [-5, 0]),
];

const roofRail: Box[] = [
  box("stoneGrey", [-3.79, 3.8], [6.9, 7.1], [-0.25, 0.02]),
  box("stoneGrey", [-3.79, -3.46], [5.95, 6.9], [-0.25, 0.02]),
  box("stoneGrey", [-1.34, -1], [5.95, 6.9], [-0.25, 0.02]),
  box("stoneGrey", [1.1, 1.46], [5.95, 6.9], [-0.25, 0.02]),
  ...([[-3.46, -1.34], [-1, 1.1], [1.46, 3.8]] as const).flatMap((bay) => [
    ...repeat(4, [6.02, 6.84], 0.075, (at) => box("steelBlack", bay, at, [-0.16, -0.08])),
    ...repeat(2, bay, 0.06, (at) => box("steelBlack", at, [6.02, 6.84], [-0.16, -0.08])),
  ]),
];

const trim: Box[] = [
  box("trimWhite", [-7.06, 2.24], [2.26, 2.42], [-1.2, 0.42]),
  box("trimWhite", [2.24, 4.7], [2.28, 2.4], [-1.2, 0.08]),
  box("trimWhite", [4.66, 7.1], [2.22, 2.38], [-1.2, 0.42]),
  box("trimWhite", [-7.06, 2.24], [4.9, 5.04], [0, 0.42]),
  box("trimWhite", [2.06, 2.24], [2.42, 4.9], [0, 0.42]),
  box("trimWhite", [4.66, 4.84], [2.38, 5], [0, 0.09]),
  // Projecting frame around the wide window beside the sign.
  box("trimWhite", [2.3, 2.47], [3.09, 4.42], [0, 0.4]),
  box("trimWhite", [4.38, 4.55], [3.09, 4.42], [0, 0.4]),
  box("trimWhite", [2.3, 4.55], [4.28, 4.42], [0, 0.4]),
  box("trimWhite", [2.3, 4.55], [3.09, 3.22], [0, 0.4]),
];

const windows: Box[] = [
  ...windowBoxes([-6.75, -4.08], [2.87, 4.57], 4, 1, "warmLight"),
  ...windowBoxes([-3.06, -2.55], [2.87, 4.61], 1, 3, "warmLight"),
  ...windowBoxes([-2.18, -1.66], [2.87, 4.61], 1, 3, "warmLight"),
  ...windowBoxes([2.5, 4.36], [3.24, 4.26], 3, 1, "warmLight"),
  ...windowBoxes([5.5, 6.26], [3.17, 4.29], 2, 1, "glass"),
  ...windowBoxes([5.55, 6.27], [5.87, 6.85], 2, 1, "warmLight", 0.05),
  // Curtains, so a lit window is not one flat colour.
  ...repeat(7, [2.55, 3.05], 0.035, (at) => box("curtain", at, [3.27, 4.23], [0.02, 0.03])),
  ...repeat(7, [3.8, 4.31], 0.035, (at) => box("curtain", at, [3.27, 4.23], [0.02, 0.03])),
  ...repeat(5, [5.6, 5.88], 0.03, (at) => box("curtain", at, [5.92, 6.8], [0.07, 0.08])),
  ...repeat(5, [-6.7, -6.2], 0.045, (at) => box("curtain", at, [2.92, 4.52], [0.02, 0.03])),
  ...repeat(5, [-4.62, -4.13], 0.045, (at) => box("curtain", at, [2.92, 4.52], [0.02, 0.03])),
];

const fins: Box[] = [
  box("steelBlack", [-3.92, -3.28], [2.42, 4.9], [0, 0.03]),
  ...repeat(5, [-3.92, -3.28], 0.07, (at) => box("steelBlack", at, [2.42, 4.9], [0, 0.2])),
  box("steelBlack", [6.32, 7.03], [2.39, 4.95], [0, 0.03]),
  ...repeat(7, [6.32, 7.03], 0.06, (at) => box("steelBlack", at, [2.39, 4.95], [0, 0.18])),
  box("signWood", sign.x, sign.y, [0, 0.05]),
  ...repeat(36, sign.x, 0.052, (at) => box("signSlat", at, sign.y, [0.05, 0.1])),
];

const ground: Box[] = [
  // Back wall of the open ground floor, with a hole for the entrance.
  box("warmWall", [-7.06, doorway.x[0]], [0, 2.26], [-1.45, doorway.z]),
  box("warmWall", [doorway.x[1], 6.94], [0, 2.26], [-1.45, doorway.z]),
  box("warmWall", doorway.x, [doorway.y[1], 2.26], [-1.45, doorway.z]),
  box("trimWhite", [doorway.x[0] - 0.1, doorway.x[0]], [0, 2.08], [-1.45, -1.2]),
  box("trimWhite", [doorway.x[1], doorway.x[1] + 0.1], [0, 2.08], [-1.45, -1.2]),
  box("trimWhite", [doorway.x[0] - 0.1, doorway.x[1] + 0.1], [doorway.y[1], 2.1], [-1.45, -1.2]),
  box("warmCeiling", [-7.06, 2.24], [2.24, 2.265], [-1.2, 0.38]),
  box("warmCeiling", [2.24, 6.94], [2.21, 2.225], [-1.2, 0.05]),
  box("steelBlack", [-3.82, -3.6], [0, 2.24], [-0.2, 0]),
  box("wallShade", [2.1, 2.24], [0, 2.24], [-1.25, 0]),
  box("wallShade", [4.66, 4.8], [0, 2.24], [-1.25, 0]),
  box("pavement", [-7.24, 7.1], [-0.06, 0], [-1.45, 1.4]),
  box("pavement", [-7.6, 7.5], [STREET_Y - 0.02, 0], [1.4, 2.7]),
];

/** The three leaves of the fixed gate on the left. */
const thirds = ([from, to]: Span): Span[] => {
  const width = (to - from) / 3;
  return [0, 1, 2].map((i) => [from + i * width + 0.01, from + (i + 1) * width - 0.01]);
};

const pillarSpans: Span[] = [[-7.45, -6.86], [-3.9, -3.63], [0.53, 0.82], [2.98, 3.27], [5.45, 5.75], [6.75, 7.05]];

const street: Box[] = [
  ...pillarSpans.map((x) => box("trimWhite", x, [0, 1.9], [1.26, 1.56])),
  box("trimWhite", [0.82, 5.45], [0, 0.93], [1.32, 1.5]),
  box("planterStone", [0.8, 5.74], [0, 0.4], [1.5, 2.1]),
  ...thirds([-6.85, -3.91]).flatMap((at) => slatPanel(at, [0.04, GATE_TOP], [1.38, 1.43], 14)),
  ...slatPanel([0.83, 2.97], [0.93, GATE_TOP], [1.38, 1.43], 9),
  ...slatPanel([3.28, 5.45], [0.93, GATE_TOP], [1.38, 1.43], 9),
  ...slatPanel([5.76, 6.74], [0.04, GATE_TOP], [1.38, 1.43], 20),
];

/** Pillar lamps, then the one on the wing. [x, y, z of the wall behind it] */
export const lamps: readonly (readonly [number, number, number])[] = [
  [-7.13, 1.5, 1.56], [-3.76, 1.5, 1.56], [0.68, 1.5, 1.56], [3.13, 1.5, 1.56], [5.6, 1.5, 1.56], [6.9, 1.5, 1.56],
  [5.2, 3.72, 0],
];
const lampBoxes = lamps.flatMap(([x, y, z]) => [
  box("steelBlack", [x - 0.08, x + 0.08], [y - 0.14, y + 0.14], [z, z + 0.13]),
  box("warmLight", [x - 0.06, x + 0.06], [y - 0.165, y + 0.165], [z + 0.02, z + 0.11]),
]);

export const churchBoxes: Box[] = [
  ...masses, ...roofRail, ...trim, ...windows, ...fins, ...ground, ...street, ...lampBoxes,
];

/** Small round lights set into the canopies: [x, y, z]. */
export const downlights: readonly (readonly [number, number, number])[] = [
  [-0.75, 4.89, 0.22], [1.45, 4.89, 0.22], [-2.37, 4.89, 0.22], [-5.4, 4.89, 0.22],
  [-5.4, 2.23, 0.1], [-2.6, 2.23, 0.1], [-0.5, 2.23, 0.1], [1.4, 2.23, 0.1], [5.9, 2.2, 0.1],
];

