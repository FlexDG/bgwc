import sharp from "sharp";
import { describe, expect, it } from "vitest";
import { churchBoxes, gateMain, type Box } from "@/features/gate-hero/scene/blueprint";
import { FEET, friends, LOOP, peopleAt, walkerAt, walkers } from "@/features/gate-hero/scene/crowd";
import { orbitPose, poses } from "@/features/gate-hero/scene/framing";
import { surroundingBoxes } from "@/features/gate-hero/scene/surroundings";

// Everything that somebody could stand in: not the ground, and nothing above their heads.
const solid = [...churchBoxes, ...surroundingBoxes].filter(({ y }) => y[1] > 0.1 && y[0] < 1.8);
const eyes = [0, 0.25, 0.5, 0.75, 1].map((orbit) => orbitPose(poses.threeQuarter, poses.front, orbit).position);

/** A person is a flat picture turned to the camera, so their shoulders sweep through the scene as it moves. */
function touches(x: number, z: number, half: number): Box | undefined {
  for (const [eyeX, , eyeZ] of eyes) {
    const away = Math.hypot(eyeX - x, eyeZ - z);
    for (let side = -half; side <= half; side += half / 6) {
      const at = [x + (side * (eyeZ - z)) / away, z - (side * (eyeX - x)) / away] as const;
      const hit = solid.find((box) => at[0] > box.x[0] && at[0] < box.x[1] && at[1] > box.z[0] && at[1] < box.z[1]);
      if (hit) return hit;
    }
  }
  return undefined;
}

describe("where people stand", () => {
  it.each(friends.map((friend, index) => [index, friend.x, friend.z] as const))("friend %i at x %f, z %f is not inside a wall or a lamp", (_, x, z) => {
    expect(touches(x, z, 0.35)).toBeUndefined();
  });

  it.each(walkers.map((walker, index) => [index, walker] as const))("walker %i stays clear of everything on the pavement", (_, walker) => {
    for (let time = 0; time < LOOP; time += 0.1) {
      const { x, z } = walkerAt(walker, time);
      // Through the gate and the door there are leaves on both sides; the lane itself is checked in crowd.test.ts.
      if (z > 1.6 && Math.abs(x) < 9) expect(touches(x, z, 0.28), `at x ${x.toFixed(2)}, z ${z.toFixed(2)}`).toBeUndefined();
    }
    expect(walker.lane).toBeGreaterThan(gateMain.x[0]);
  });

  // The pictures leave a little room under the shoes. Without taking it off, everybody hovers.
  it.each(["people.avif", "people-small.avif"])("%s: shoes are on the ground", async (file) => {
    const { data, info } = await sharp(`public/images/scene/${file}`).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    for (const { at, size, cell } of peopleAt(3, { x: 0, z: 20 }, 1)) {
      const [left, top, width, height] = [cell[0] * info.width, cell[1] * info.height, cell[2] * info.width, cell[3] * info.height].map(Math.round) as [number, number, number, number];
      let lowest = 0;
      for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
        if ((data[((top + y) * info.width + left + x) * 4 + 3] ?? 0) > 128) lowest = y;
      }
      const shoes = at[1] + (1 - (lowest + 1) / height) * size[1];
      expect(Math.abs(shoes)).toBeLessThan(0.02);
    }
    expect(FEET).toBeGreaterThan(0);
  });
});
