import { describe, expect, it } from "vitest";
import { doorwayOnScreen, fitLens, leanPose, openingClip, orbitPose, poses, project, viewAt, type Rect } from "@/features/gate-hero/scene/framing";
import { doorway, frameBounds } from "@/features/gate-hero/scene/measures";
import { frontIsOut, inFront, inWhite, layerAt, letterOrder, nextStop, stops, toFront, toWhite, travel, travelEase, travelTime } from "@/features/gate-hero/timeline";
import { pickTier, type Device } from "@/features/gate-hero/useDeviceTier";

describe("device tier", () => {
  const desktop: Device = { reducedMotion: false, saveData: false, webgl: "good", memory: 8, cores: 8, width: 1080 };

  it.each<[string, Partial<Device>, string]>([
    ["a capable computer", {}, "full"],
    ["unknown memory and cores (Safari, Firefox)", { memory: undefined, cores: undefined }, "full"],
    ["little memory", { memory: 4 }, "lite"],
    ["few cores", { cores: 4 }, "lite"],
    ["a phone", { width: 360 }, "lite"],
    ["reduced motion", { reducedMotion: true }, "static"],
    ["Save-Data", { saveData: true }, "static"],
    ["no WebGL", { webgl: "none" }, "static"],
    ["software rendering", { webgl: "slow" }, "static"],
    ["reduced motion, but asked for the 3D", { reducedMotion: true, asked: true }, "full"],
    ["software rendering, but asked for the 3D", { webgl: "slow", asked: true }, "lite"],
    ["no WebGL, whatever was asked", { webgl: "none", asked: true }, "static"],
  ])("%s", (_, change, tier) => expect(pickTier({ ...desktop, ...change })).toBe(tier));
});

describe("gate timeline", () => {
  it("moves one stop at a time in both directions", () => {
    const [start, front, white] = stops;
    expect(nextStop(0.05, 1)).toBe(front);
    expect(nextStop(0.05, -1)).toBe(start);
    expect(nextStop(front, 1)).toBe(white);
    expect(nextStop(front, -1)).toBe(start);
    expect(nextStop(0.7, -1)).toBe(front);
  });

  it("leaves the visitor alone at both ends", () => {
    expect(nextStop(0, 1)).toBeNull();
    expect(nextStop(1, 1)).toBeNull();
    expect(nextStop(1, -1)).toBeNull();
    expect(nextStop(0.5, 0)).toBeNull();
  });

  it("takes less time for a shorter way, but is never abrupt", () => {
    expect(travelTime(0, stops[1])).toBeCloseTo(travel.toFront);
    expect(travelTime(stops[1], 1)).toBeCloseTo(travel.toWhite);
    expect(travelTime(0.41, stops[1])).toBe(travel.shortest);
  });

  it("gets under way at once, settles slowly and never turns back", () => {
    const curve = Array.from({ length: 101 }, (_, i) => travelEase(i / 100));
    expect([curve[0], curve[100]]).toEqual([0, 1]);
    curve.slice(1).forEach((value, i) => expect(value).toBeGreaterThanOrEqual(curve[i] ?? NaN));
    expect(travelEase(0.5)).toBeGreaterThan(0.55);
  });

  it("keeps every window inside its own segment", () => {
    for (const window of Object.values(toFront)) {
      const { at, duration } = inFront(window);
      expect(at).toBeGreaterThanOrEqual(0);
      expect(at + duration).toBeLessThanOrEqual(stops[1] + 1e-9);
    }
    for (const window of Object.values(toWhite)) {
      const { at, duration } = inWhite(window);
      expect(at).toBeGreaterThanOrEqual(stops[1]);
      expect(at + duration).toBeLessThanOrEqual(1 + 1e-9);
    }
  });

  it("shows the front gate text only around its own stop", () => {
    expect([0, 0.1, stops[1], 0.5, 0.8, 1].map(frontIsOut)).toEqual([false, false, true, true, false, false]);
  });

  it("hands over from layer to layer, and raises every letter once", () => {
    expect([0, stops[1], 1].map(layerAt)).toEqual(["a", "b", "white"]);
    expect(letterOrder.toSorted((a, b) => a - b)).toEqual([..."BeautifulGate"].map((_, index) => index));
  });
});

describe("camera", () => {
  const stage = { width: 1440, height: 900 };
  const frame: Rect = { x: 600, y: 80, width: 800, height: 600 };
  const frames = { a: frame, b: { x: 100, y: 200, width: 1240, height: 500 } };

  it.each(Object.entries({ threeQuarter: poses.threeQuarter, front: poses.front }))("fits the whole building in its frame: %s", (_, pose) => {
    const lens = fitLens(pose, frame);
    for (const x of frameBounds.x) for (const y of frameBounds.y) for (const z of frameBounds.z) {
      const [px, py] = project([x, y, z], pose);
      expect(px * lens.scale + lens.cx).toBeGreaterThanOrEqual(frame.x - 0.01);
      expect(px * lens.scale + lens.cx).toBeLessThanOrEqual(frame.x + frame.width + 0.01);
      expect(py * lens.scale + lens.cy).toBeGreaterThanOrEqual(frame.y - 0.01);
      expect(py * lens.scale + lens.cy).toBeLessThanOrEqual(frame.y + frame.height + 0.01);
    }
  });

  it("shows the building facing left: the visitor stands on its right", () => {
    expect(poses.threeQuarter.position[0]).toBeGreaterThan(10);
    const height = (x: number) => project([x, frameBounds.y[0], 0], poses.threeQuarter)[1] - project([x, frameBounds.y[1], 0], poses.threeQuarter)[1];
    expect(height(frameBounds.x[1])).toBeGreaterThan(height(frameBounds.x[0]) * 1.3);
  });

  it("leans towards the mouse without coming closer, and stands straight at the door", () => {
    const { position, target } = leanPose(poses.front, 0.05, 0);
    const distance = (from: readonly number[]) => Math.hypot((from[0] ?? 0) - target[0], (from[2] ?? 0) - target[2]);
    expect(distance(position)).toBeCloseTo(distance(poses.front.position));
    const near = { orbit: 1, dolly: 0.6 };
    expect(viewAt(near, frames, stage, { turn: 0.05, rise: 0.5 })).toEqual(viewAt(near, frames, stage));
  });

  it("starts and ends the swing exactly on its poses", () => {
    const close = (a: readonly number[], b: readonly number[]) => a.forEach((value, i) => expect(value).toBeCloseTo(b[i] ?? NaN));
    close(orbitPose(poses.threeQuarter, poses.front, 0).position, poses.threeQuarter.position);
    close(orbitPose(poses.threeQuarter, poses.front, 1).position, poses.front.position);
  });

  it("does not jump where the swing hands over to the walk", () => {
    const before = viewAt({ orbit: 1, dolly: 0 }, frames, stage);
    const after = viewAt({ orbit: 1, dolly: 1e-6 }, frames, stage);
    expect(after.lens.scale).toBeCloseTo(before.lens.scale, 1);
    expect(after.pose.position[2]).toBeCloseTo(before.pose.position[2], 3);
  });

  it("ends with the doorway in the middle and nothing left of the stage", () => {
    const { pose, lens } = viewAt({ orbit: 1, dolly: 1 }, frames, stage);
    const corners = doorwayOnScreen(pose, lens);
    const middle = corners.reduce((sum, [x]) => sum + x, 0) / 4;
    expect(middle).toBeCloseTo(stage.width / 2, 0);
    expect(doorway.x[1]).toBeGreaterThan(doorway.x[0]);
    const screen = "0px 0px, 1440px 0px, 1440px 900px, 0px 900px, 0px 0px";
    const [outside, hole] = [screen, screen.replaceAll(/(\d+)px/g, "$1.0px")];
    expect(openingClip(corners, stage, 1)).toBe(`polygon(evenodd, ${outside}, ${hole}, 0px 0px)`);
  });
});
