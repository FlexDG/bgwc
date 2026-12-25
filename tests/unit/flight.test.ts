import { describe, expect, it } from "vitest";
import { flightAt, type Course, type Flight } from "@/features/welcome/flight";
import { slots } from "@/features/welcome/slots";

// Numbers of the real page at 1440 x 900.
const course: Course = { holdFrom: 4000, holdTo: 5350, leave: 5980, view: 900 };
const flights: Flight[] = slots.map(({ tilt, drift, landing }, index) => ({
  slot: { x: index % 2 ? 1282 : 137, y: 4250 + index * 90, width: 250 },
  card: { x: 394 + index * 160, y: index < 2 ? 7100 : 7670, width: index < 2 ? 586 : 370 },
  tilt,
  drift,
  landing,
}));
const scrolls = Array.from({ length: 480 }, (_, i) => 3500 + i * 10);

describe.each(flights.map((flight, index) => [index, flight] as const))("photo %i", (_, flight) => {
  const onScreen = (scroll: number) => {
    const { x, y } = flightAt(scroll, flight, course);
    return { x: flight.card.x + x, y: flight.card.y + y - scroll };
  };
  const landed = flight.card.y - course.view * flight.landing.across;

  it("keeps its place on the screen from the end of the sentence until it sets off", () => {
    const [first, last] = [onScreen(course.holdTo), onScreen(course.leave)];
    expect(last.x).toBeCloseTo(first.x, 6);
    expect(last.y).toBeCloseTo(first.y, 6);
    expect(first.x).toBeCloseTo(flight.slot.x, 6);
  });

  it("ends exactly in its card and stays there", () => {
    for (const scroll of [landed, landed + 5000]) {
      const { x, y, scale, rotation } = flightAt(scroll, flight, course);
      for (const [value, end] of [[x, 0], [y, 0], [scale, 1], [rotation, 0]] as const) expect(value).toBeCloseTo(end, 6);
    }
  });

  it("is down, straight and full size before the sideways movement ends", () => {
    const { x, y, scale, rotation } = flightAt(flight.card.y - course.view * flight.landing.down, flight, course);
    expect(y).toBeCloseTo(0, 6);
    expect(scale).toBeCloseTo(1, 6);
    expect(rotation).toBeCloseTo(0, 6);
    expect(Math.abs(x)).toBeGreaterThan(5);
  });

  it("never jumps, and only grows", () => {
    for (const [index, scroll] of scrolls.entries()) {
      const before = scrolls[index - 1];
      if (before === undefined) continue;
      expect(Math.abs(onScreen(scroll).y - onScreen(before).y)).toBeLessThan(40);
      expect(Math.abs(onScreen(scroll).x - onScreen(before).x)).toBeLessThan(40);
      expect(flightAt(scroll, flight, course).scale).toBeGreaterThanOrEqual(flightAt(before, flight, course).scale - 1e-9);
    }
  });
});
