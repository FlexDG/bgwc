import { describe, expect, it } from "vitest";
import { gateMain } from "@/features/gate-hero/scene/blueprint";
import { friends, LOOP, peopleAt, walkerAt, walkers, welcome } from "@/features/gate-hero/scene/crowd";
import { doorway } from "@/features/gate-hero/scene/measures";

const STEP = 0.05;
const moments = Array.from({ length: LOOP / STEP }, (_, i) => i * STEP);
const fence = 1.4;

describe("people at the gate", () => {
  it.each(walkers.map((walker, index) => [index, walker] as const))("walker %i walks without jumping, and only through the open gate", (_, walker) => {
    const speed = walker.stride / walker.step;
    for (const time of moments) {
      const [here, next] = [walkerAt(walker, time), walkerAt(walker, time + STEP)];
      if (next.gone < here.gone) continue; // back to the start, where nobody sees them
      expect(Math.hypot(next.x - here.x, next.z - here.z)).toBeLessThanOrEqual(speed * STEP + 0.01);
      if (here.z > fence) continue;
      expect(here.x).toBeGreaterThan(gateMain.x[0]);
      expect(here.x).toBeLessThan(gateMain.x[1]);
    }
  });

  it("nobody walks through the people who stand and talk", () => {
    for (const walker of walkers) for (const time of moments) for (const friend of friends) {
      const { x, z } = walkerAt(walker, time);
      expect(Math.hypot(x - friend.x, z - friend.z)).toBeGreaterThan(0.45);
    }
  });

  it("the doors stand open for whoever passes them, and close again", () => {
    for (const walker of walkers) for (const time of moments) {
      const { z } = walkerAt(walker, time);
      if (Math.abs(z - doorway.z) < 0.3) expect(welcome(time)).toBeGreaterThan(0.9);
    }
    expect(Math.min(...moments.map(welcome))).toBe(0);
  });

  it("everybody is gone once the camera needs the way", () => {
    expect(peopleAt(3, { x: 0, z: 20 }, 0).every(({ tint }) => tint?.[3] === 0)).toBe(true);
  });
});
