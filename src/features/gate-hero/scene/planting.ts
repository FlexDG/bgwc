import type { Cutout } from "./cutout";

// Where each plant sits in plants.avif, and how wide it is for a height of 1. Printed by the script that packed it.
const atlas = {
  tallTree: { cell: [0, 0, 0.26823, 0.63063], ratio: 0.981 },
  wideTree: { cell: [0.27344, 0, 0.3431, 0.63063], ratio: 1.255 },
  slimTree: { cell: [0.62174, 0, 0.1748, 0.63063], ratio: 0.639 },
  coconut: { cell: [0.80176, 0, 0.1582, 0.63063], ratio: 0.579 },
  areca: { cell: [0, 0.64264, 0.16699, 0.34535], ratio: 1.115 },
  hedge: { cell: [0.1722, 0.64264, 0.61296, 0.22523], ratio: 6.277 },
} as const;
type Plant = keyof typeof atlas;

function plant(kind: Plant, x: number, z: number, height: number, light: readonly [number, number, number], more: Partial<Cutout> & { mirror?: boolean } = {}): Cutout {
  const { cell, ratio } = atlas[kind];
  const { mirror, ...rest } = more;
  return { at: [x, -0.05, z], size: [height * ratio * (mirror ? -1 : 1), height], cell, tint: [...light, 1], sway: height * 0.012, ...rest };
}

/** Repeatable "random" numbers, so every visitor and every poster shows the same trees. */
const noise = (seed: number) => {
  const value = Math.sin(seed * 127.1) * 43758.5453;
  return value - Math.floor(value);
};

const kinds: Plant[] = ["wideTree", "tallTree", "coconut", "tallTree", "wideTree"];
/** Far trees in a ring behind the neighbourhood, dark against the last light. */
const treeline = Array.from({ length: 24 }, (_, i) => {
  const turn = ((-92 + i * 6.6 + noise(i) * 3) * Math.PI) / 180;
  const away = 30 + noise(i + 40) * 9;
  const shade = 0.09 + noise(i + 7) * 0.06;
  return plant(kinds[i % 5] ?? "wideTree", Math.sin(turn) * away, -Math.cos(turn) * away, 6.5 + noise(i + 20) * 4.5, [shade, shade * 0.95, shade * 1.5], { mirror: i % 2 === 0 });
});

const near = [
  plant("coconut", 6.2, -13, 12.6, [0.42, 0.42, 0.52]),
  plant("coconut", -5.2, -11, 12.2, [0.46, 0.46, 0.55], { mirror: true }),
  plant("wideTree", 17.5, -8, 10.5, [0.42, 0.44, 0.5]),
  plant("wideTree", -18, -7, 10, [0.4, 0.42, 0.5], { mirror: true }),
  plant("tallTree", 1.2, -7.5, 10.4, [0.62, 0.62, 0.62]),
  plant("wideTree", -11.6, -3.6, 9.4, [0.7, 0.7, 0.66]),
  plant("tallTree", 11.6, -2.4, 9.6, [0.75, 0.74, 0.68], { mirror: true }),
  plant("slimTree", -9.1, 0.4, 7.2, [1, 0.96, 0.86]),
  plant("slimTree", 9.6, 0.5, 7.6, [1.05, 1, 0.88], { mirror: true }),
];

const planter = [1.66, 1.8, 1.95, 2.07].map((z, i) =>
  plant("hedge", 3.27, z, 0.56 - i * 0.03, [0.55 + i * 0.16, 0.55 + i * 0.16, 0.5 + i * 0.13], { at: [3.27, 0.34, z], size: [i % 2 ? 4.86 : -4.86, 0.56 - i * 0.03], fixed: true, sway: 0 }),
);

/** Far to near: they are painted in this order. */
export const plants: Cutout[] = [
  ...treeline.toSorted((a, b) => a.at[2] - b.at[2]),
  ...near.toSorted((a, b) => a.at[2] - b.at[2]),
  // The palm beside the sign grows out of the courtyard, behind the fence.
  plant("areca", 2.75, 0.85, 2.3, [0.7, 0.86, 0.5], { at: [2.75, 0.6, 0.85], sway: 0.05 }),
  ...planter,
];
