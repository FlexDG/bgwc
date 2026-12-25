import { box, type Box } from "./blueprint";
import { lanternBoxes } from "./lanterns";
import { KERB, STREET_Y, type Span } from "./measures";

/** A flat-roofed house in the distance with a few lit windows. */
function house(x: number, z: number, width: number, height: number, lit: readonly number[]): Box[] {
  const [left, right]: Span = [x - width / 2, x + width / 2];
  return [
    box("duskWall", [left, right], [-0.1, height], [z - 5, z]),
    box("duskRoof", [left - 0.35, right + 0.35], [height, height + 0.28], [z - 5.3, z + 0.5]),
    ...lit.map((at) => box("duskWindow", [left + width * at, left + width * at + 0.8], [height - 1.75, height - 0.75], [z, z + 0.04])),
  ];
}

const pole = (x: number, z: number): Box[] => [
  box("duskPole", [x - 0.09, x + 0.09], [0, 8.6], [z - 0.09, z + 0.09]),
  box("duskPole", [x - 0.9, x + 0.9], [7.9, 8.02], [z - 0.05, z + 0.05]),
  box("duskPole", [x - 0.7, x + 0.7], [7.2, 7.3], [z - 0.05, z + 0.05]),
];
const poles = [[-27, 3.1], [-13.4, 3.1], [13.6, 3.1], [29, 3.1]] as const;

/** Plain neighbours so that the church stands in a street. Not a record of the real one. */
export const surroundingBoxes: Box[] = [
  // The pavement and its kerb go on in both directions, with garden walls behind it.
  box("pavement", [-60, -7.6], [STREET_Y - 0.02, 0], [0.6, 2.7]),
  box("pavement", [7.5, 60], [STREET_Y - 0.02, 0], [0.6, 2.7]),
  box("pavement", [-7.6, -7.24], [STREET_Y - 0.02, 0], [0.6, 1.4]),
  box("pavement", [7.1, 7.5], [STREET_Y - 0.02, 0], [0.6, 1.4]),
  box("kerb", [-60, 60], [STREET_Y - 0.02, 0.012], [KERB - 0.16, KERB]),
  box("duskWall", [-60, -7.5], [0, 1.65], [0.75, 0.95]),
  box("duskRoof", [-60, -7.5], [1.65, 1.75], [0.7, 1]),
  box("duskWall", [7.3, 60], [0, 1.65], [0.75, 0.95]),
  box("duskRoof", [7.3, 60], [1.65, 1.75], [0.7, 1]),
  box("duskGround", [-70, 70], [-0.2, -0.12], [-60, 0.7]),
  ...house(-15.5, -11, 7, 3.6, [0.18, 0.62]),
  ...house(-24, -15, 8, 5.4, [0.12, 0.4, 0.75]),
  ...house(-35, -9, 9, 3.8, [0.3, 0.6]),
  ...house(14.5, -12, 7.5, 5.2, [0.2, 0.66]),
  ...house(24, -14, 8, 3.7, [0.15, 0.55]),
  ...poles.flatMap(([x, z]) => pole(x, z)),
  ...lanternBoxes,
];

type Point = readonly [number, number, number];

/** A hanging line in short straight pieces. */
export function hang(from: Point, to: Point, sag: number, pieces: number): Point[] {
  return Array.from({ length: pieces + 1 }, (_, i) => {
    const t = i / pieces;
    return [from[0] + (to[0] - from[0]) * t, from[1] + (to[1] - from[1]) * t - sag * 4 * t * (1 - t), from[2] + (to[2] - from[2]) * t] as const;
  });
}

/** Power lines from pole to pole, seen on every street in Pampanga. */
export const cables: Point[][] = poles.slice(1).flatMap(([x, z], index) => {
  const [before = 0] = poles[index] ?? [];
  return [-0.8, 0, 0.8].map((offset) => hang([before + offset, 8, z], [x + offset, 8, z], 0.9, 12));
});

/** Festoon lights along the roof rail and out to the trees at both sides. They keep clear of the sign. */
export const festoons: Point[][] = [
  hang([-3.79, 7.12, 0.1], [-1.2, 7.12, 0.1], 0.34, 8),
  hang([-1.2, 7.12, 0.1], [1.28, 7.12, 0.1], 0.34, 8),
  hang([1.28, 7.12, 0.1], [3.8, 7.12, 0.1], 0.34, 8),
  hang([-7.1, 7.4, 0.9], [-13.4, 7, 3.1], 1.5, 16),
  hang([7, 7.7, 0.1], [13.6, 7, 3.1], 1.6, 16),
];
