import type { Page } from "@playwright/test";
import { expect, pretendRealGpu, test, withoutWebgl } from "./helpers";

const gate = (page: Page) => page.locator("#gate");
const heroTop = (page: Page) => page.locator('[data-layer="a"]').evaluate((layer) => Math.round(layer.getBoundingClientRect().top));
const view3d = (page: Page) => page.getByRole("button", { name: "View in 3D" });

/** Opens the home page as on a slow line: text and styles are there, the scripts wait until `arrive` is called. */
async function openBeforeScripts(page: Page) {
  let arrive = () => {};
  const arrived = new Promise<void>((resolve) => (arrive = resolve));
  await page.route("**/_next/static/**/*.js", async (route) => {
    await arrived;
    await route.continue();
  });
  await page.goto("/", { waitUntil: "commit" });
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  return arrive;
}

test.describe("first load", () => {
  test.describe.configure({ timeout: 90_000 });

  test("scrolling before the 3D has arrived does not switch it off", async ({ page }) => {
    await pretendRealGpu(page);
    const arrive = await openBeforeScripts(page);
    await page.evaluate(() => scrollTo({ top: 360, behavior: "instant" }));
    // The second text layer would lie on top of the first one.
    await expect(page.locator("[data-wordmark]")).toBeHidden();
    expect(await heroTop(page)).toBe(0);
    arrive();
    await expect(gate(page)).toHaveAttribute("data-scene", "ready", { timeout: 45_000 });
  });

  test("without good graphics, somebody who has scrolled already keeps the opening in view", async ({ page }) => {
    const arrive = await openBeforeScripts(page);
    await page.evaluate(() => scrollTo({ top: 360, behavior: "instant" }));
    arrive();
    await expect(view3d(page)).toBeVisible({ timeout: 20_000 });
    await expect(gate(page)).toHaveAttribute("data-gate", "static");
    expect(await heroTop(page)).toBe(0);
    await expect(page.locator("[data-wordmark]")).toBeVisible();
  });

  test("a visitor whose settings turn the 3D off can ask for it", async ({ page }) => {
    await pretendRealGpu(page);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    await expect(gate(page)).toHaveAttribute("data-gate", "static");
    await view3d(page).click();
    await expect(gate(page)).toHaveAttribute("data-scene", "ready", { timeout: 45_000 });
    await expect(view3d(page)).toHaveCount(0);
  });

  test("nothing is offered that the device cannot do", async ({ page }) => {
    await withoutWebgl(page);
    await page.goto("/");
    await expect(gate(page)).toHaveAttribute("data-gate", "static");
    await page.waitForTimeout(1000);
    await expect(view3d(page)).toHaveCount(0);
  });

  test("the first picture fills the screen, whatever its shape", async ({ page, isMobile }) => {
    test.skip(isMobile, "goes through the sizes by itself");
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    const sizes = [[360, 740], [844, 390], [932, 430], [768, 1024], [1024, 768], [1024, 1366], [1280, 585], [1366, 625], [1440, 900], [1536, 730], [1890, 905], [1920, 1080], [2560, 1080], [3440, 1300], [3840, 1080]] as const;
    for (const [width, height] of sizes) {
      await page.setViewportSize({ width, height });
      const gaps = await page.evaluate(() => {
        const layer = document.querySelector('[data-layer="a"]')!.getBoundingClientRect();
        const picture = [...document.querySelectorAll('[data-frame="a"] img')].map((image) => image.getBoundingClientRect()).find((box) => box.width > 5)!;
        return [picture.left - layer.left, layer.right - picture.right, picture.top - layer.top, layer.bottom - picture.bottom].map((gap) => Math.max(0, Math.round(gap)));
      });
      expect(gaps, `left, right, top, bottom at ${width}x${height}`).toEqual([0, 0, 0, 0]);
    }
  });
});
