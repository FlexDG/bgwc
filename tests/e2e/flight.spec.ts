import type { Page } from "@playwright/test";
import { expect, test, withoutWebgl } from "./helpers";

// The five photos of the ministry cards, which stand around the statement first. The gate in front of it does not
// matter here, so it stays static.
test.beforeEach(({ page }) => withoutWebgl(page));

type Photo = { x: number; y: number; dx: number; dy: number; scale: number; tilt: number; top: number };

/** Where the photos are now, and how far that is from their frames in the cards. */
const photos = (page: Page) =>
  page.evaluate(() =>
    [...document.querySelectorAll<HTMLElement>("[data-photo]")].map((photo): Photo => {
      const middle = (element: Element) => {
        const { left, top, width, height } = element.getBoundingClientRect();
        return { x: left + width / 2, y: top + height / 2 };
      };
      const [here, frame] = [middle(photo), middle(photo.parentElement!)];
      const { a, b } = new DOMMatrix(getComputedStyle(photo).transform);
      return { ...here, dx: here.x - frame.x, dy: here.y - frame.y, scale: Math.hypot(a, b), tilt: (Math.atan2(b, a) * 180) / Math.PI, top: photo.getBoundingClientRect().top };
    }),
  );

/** How many corners and middles of the matching elements are under a photo, whatever its tilt. */
const covered = (page: Page, selector: string) =>
  page.evaluate((wanted) => {
    const all = [...document.querySelectorAll<HTMLElement>("[data-photo]")].map((photo) => {
      const { left, top, width, height } = photo.getBoundingClientRect();
      const turned = new DOMMatrix(getComputedStyle(photo).transform);
      const scale = Math.hypot(turned.a, turned.b);
      return { x: left + width / 2, y: top + height / 2, cos: turned.a / scale, sin: turned.b / scale, w: (photo.offsetWidth * scale) / 2, h: (photo.offsetHeight * scale) / 2 };
    });
    let hits = 0;
    for (const element of document.querySelectorAll(wanted)) {
      const box = element.getBoundingClientRect();
      if (!box.width || box.bottom < 0 || box.top > innerHeight) continue;
      for (const px of [box.left, (box.left + box.right) / 2, box.right]) for (const py of [box.top, (box.top + box.bottom) / 2, box.bottom]) {
        if (all.some(({ x, y, cos, sin, w, h }) => Math.abs((px - x) * cos + (py - y) * sin) < w && Math.abs((py - y) * cos - (px - x) * sin) < h)) hits += 1;
      }
    }
    return hits;
  }, selector);

/** Scrolls until the top of something is this far down the screen, 0 to 1. */
const bring = async (page: Page, selector: string, down: number) => {
  await page.evaluate(
    ([target, part]) => scrollTo({ top: document.querySelector(target)!.getBoundingClientRect().top + scrollY - innerHeight * part, behavior: "instant" }),
    [selector, down] as const,
  );
  await page.waitForTimeout(120);
};

const away = ({ dx, dy }: Photo) => Math.hypot(dx, dy);
const home = async (page: Page) => Math.max(...(await photos(page)).map((photo) => away(photo) + Math.abs(photo.scale - 1) * 100 + Math.abs(photo.tilt)));
const LAST_CARD = "li:has([data-photo]):last-child";

test.describe("on a wide screen", () => {
  test.beforeEach(async ({ page, isMobile }) => {
    test.skip(isMobile, "the photos stay in their cards on phones");
    await page.goto("/");
    // The movement loads after the page.
    await expect.poll(async () => Math.min(...(await photos(page)).map(away)), { timeout: 20_000 }).toBeGreaterThan(100);
  });

  test("five photos stand around the statement, one element each", async ({ page }) => {
    await expect(page.locator("[data-photo] img")).toHaveCount(5);
    await expect(page.locator("#statement img")).toHaveCount(0);

    const header = await page.locator("header").evaluate((element) => element.getBoundingClientRect().bottom);
    for (const down of [0, -0.7, -1.4]) {
      await bring(page, "#statement", down);
      const all = await photos(page);
      expect(all.map(({ x }) => (x < 1440 * 0.25 ? "left" : x > 1440 * 0.75 ? "right" : "middle"))).toEqual(["left", "right", "left", "right", "right"]);
      expect(all.map(({ tilt }) => Math.round(tilt))).toEqual([-7, 8, -2, 3, -2]);
      for (const { y, top, scale } of all) {
        expect(top).toBeGreaterThan(header);
        expect(y).toBeLessThan(900);
        expect(scale).toBeLessThan(0.8);
      }
      expect(await covered(page, "#statement p[aria-hidden] div div")).toBe(0);
    }
  });

  test("they pass Join us without covering it, land in their cards, and come back", async ({ page }) => {
    await bring(page, "#sundays", 0.9);
    const before = await photos(page);

    for (let down = 0.9; down > -0.9; down -= 0.1) {
      await bring(page, "#sundays", down);
      expect(await covered(page, "#sundays :is(h2, p, a, address)"), `Join us at ${down.toFixed(1)}`).toBe(0);
    }
    await bring(page, LAST_CARD, 0.2);
    await expect.poll(() => home(page)).toBeLessThan(0.5);

    await bring(page, "#sundays", 0.9);
    const after = await photos(page);
    for (const [index, { x, y, scale, tilt }] of after.entries()) {
      expect(x).toBeCloseTo(before[index]!.x, 0);
      expect(y).toBeCloseTo(before[index]!.y, 0);
      expect(scale).toBeCloseTo(before[index]!.scale, 2);
      expect(tilt).toBeCloseTo(before[index]!.tilt, 1);
    }
  });

  test("everything is measured again when the window changes", async ({ page }) => {
    for (const [width, height] of [[1100, 800], [1800, 1000]] as const) {
      await page.setViewportSize({ width, height });
      await bring(page, "#statement", -0.5);
      await expect.poll(async () => (await photos(page)).every(({ x, y }) => (x < width * 0.25 || x > width * 0.75) && y > 0 && y < height)).toBe(true);
      await bring(page, LAST_CARD, 0.2);
      await expect.poll(() => home(page)).toBeLessThan(0.5);
    }
    // Too narrow for photos beside the text: they go home at once.
    await page.setViewportSize({ width: 900, height: 1000 });
    await bring(page, "#statement", 0);
    await expect.poll(() => home(page)).toBeLessThan(0.5);
  });
});

for (const [name, size, motion] of [
  ["a tablet", { width: 768, height: 1024 }, "no-preference"],
  ["a phone", { width: 360, height: 740 }, "no-preference"],
  ["a wide screen with reduced motion", { width: 1440, height: 900 }, "reduce"],
] as const) {
  test(`on ${name} the photos just sit in their cards`, async ({ page }) => {
    await page.setViewportSize(size);
    await page.emulateMedia({ reducedMotion: motion });
    await page.goto("/");
    await page.waitForTimeout(1200);
    for (const [target, down] of [["#statement", 0], ["#sundays", 0.3], [LAST_CARD, 0.4]] as const) {
      await bring(page, target, down);
      expect(await home(page)).toBeLessThan(0.01);
    }
  });
}
