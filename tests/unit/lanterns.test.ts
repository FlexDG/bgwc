import { describe, expect, it } from "vitest";
import { gateMain } from "@/features/gate-hero/scene/blueprint";
import { LOOP, walkerAt, walkers } from "@/features/gate-hero/scene/crowd";
import { lanternLevel, lanterns, RESTING } from "@/features/gate-hero/scene/lanterns";

describe("the lanterns along the sidewalk", () => {
  it("leave the gate free", () => {
    for (const { x } of lanterns) expect(x < gateMain.x[0] - 0.1 || x > gateMain.x[1] + 0.1).toBe(true);
  });

  it("stand clear of everybody who walks by", () => {
    for (const walker of walkers) for (let time = 0; time < LOOP; time += 0.05) for (const lantern of lanterns) {
      const { x, z, gone } = walkerAt(walker, time);
      if (gone < 1) expect(Math.hypot(x - lantern.x, z - lantern.z)).toBeGreaterThan(0.25);
    }
  });

  it("light up one after the other, towards the gate", () => {
    const middle = (gateMain.x[0] + gateMain.x[1]) / 2;
    const away = lanterns.map(({ x }) => Math.abs(x - middle));
    expect(away.at(-1)).toBeLessThan(away[0] ?? 0);
    for (const index of lanterns.keys()) {
      expect(lanternLevel(index, 0)).toBeCloseTo(RESTING, 6);
      expect(lanternLevel(index, 1)).toBeCloseTo(1, 6);
      if (index > 0) expect(lanternLevel(index, 0.5)).toBeLessThanOrEqual(lanternLevel(index - 1, 0.5));
    }
  });
});
