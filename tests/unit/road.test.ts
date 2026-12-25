import { describe, expect, it } from "vitest";
import { fitLens, poses, project, type Rect } from "@/features/gate-hero/scene/framing";
import { KERB, STREET_Y } from "@/features/gate-hero/scene/measures";
import { laneFor } from "@/features/gate-hero/scene/road";

// Read from the page in a browser: the frame of the front gate, top and height of the wordmark, top of the times.
const screens: [size: string, frame: [number, number, number, number], top: number, height: number, times: number][] = [
  ["320x640", [6, 170, 307, 253], 379, 103, 507],
  ["360x740", [7, 155, 346, 377], 466, 116, 607],
  ["600x960", [12, 175, 576, 525], 609, 194, 827],
  ["768x1024", [15, 114, 737, 494], 619, 248, 891],
  ["1024x768", [143, 114, 737, 445], 568, 104, 697],
  ["1024x1366", [143, 126, 737, 1019], 1166, 104, 1295],
  ["1366x625", [191, 116, 984, 265], 386, 139, 549],
  ["1440x700", [202, 117, 1037, 330], 454, 147, 624],
  ["1440x900", [202, 121, 1037, 522], 654, 147, 824],
  ["1920x950", [269, 121, 1382, 523], 655, 196, 874],
  ["2560x1080", [358, 123, 1843, 585], 720, 261, 1004],
];

describe("the lane line", () => {
  it.each(screens)("%s: runs over free road, not through the wordmark or the times", (_, [x, y, width, height], top, tall, times) => {
    const frame: Rect = { x, y, width, height };
    const lane = laneFor(frame, { x: 0, y: top, width, height: tall }, times);
    const lens = fitLens(poses.front, frame);
    const line = project([0, STREET_Y, lane], poses.front)[1] * lens.scale + lens.cy;
    expect(lane).toBeGreaterThan(KERB + 0.3);
    // The letters do not fill their box: 6% above them and 10% below are empty.
    expect(line < top + tall * 0.06 || (line > top + tall * 0.9 && line < times)).toBe(true);
  });
});
