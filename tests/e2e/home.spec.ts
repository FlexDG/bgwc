import type { Page } from "@playwright/test";
import { expect, pretendRealGpu, swipe, test, walkDown, withoutWebgl } from "./helpers";

const times = ["10:00 AM", "1:00 PM", "6:00 PM"];
const gate = (page: Page) => page.locator("#gate");

async function expectTimesOnFirstScreen(page: Page) {
  for (const time of times) await expect(gate(page).getByText(time).first()).toBeInViewport({ ratio: 1 });
}

/** The whole page has to be readable, not just present. */
async function expectReadable(page: Page) {
  await walkDown(page);
  for (const name of ["Join us this Sunday", "Our own songs are on the way", "Find us in Mabiga"]) {
    const heading = page.getByRole("heading", { name });
    await heading.scrollIntoViewIfNeeded();
    await expect(heading).toBeInViewport();
  }
}

test.describe("without 3D", () => {
  test("WebGL disabled", async ({ page }) => {
    await withoutWebgl(page);
    await page.goto("/");
    await expectTimesOnFirstScreen(page);
    await expect(gate(page)).toHaveAttribute("data-gate", "static");
    await expect(page.locator("canvas")).toHaveCount(0);
    await expectReadable(page);
  });

  test("reduced motion", async ({ page }) => {
    await pretendRealGpu(page);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    await expectTimesOnFirstScreen(page);
    await expect(gate(page)).toHaveAttribute("data-gate", "static");
    await expect(page.locator("canvas")).toHaveCount(0);
    await expectReadable(page);
    // Nothing on the page is left shifted, faded or split into letters.
    const animated = await page.locator("main [style*='translate']:not([style*='translate: none']), main [aria-hidden] > div[style*='opacity']").count();
    expect(animated).toBe(0);
  });
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("the first screen still has the times, and the page its content", async ({ page, problems }) => {
    await page.goto("/");
    await expectTimesOnFirstScreen(page);
    await expect(page.getByRole("heading", { name: "Find us in Mabiga" })).toBeVisible();
    problems.length = 0; // the scripts the browser refused to load
  });
});

test.describe("with 3D", () => {
  // Software rendering is slow, and that is all a test machine has.
  test.describe.configure({ timeout: 90_000 });

  test.beforeEach(async ({ page }) => {
    await pretendRealGpu(page);
    await page.goto("/");
    await expect(gate(page)).toHaveAttribute("data-scene", "ready", { timeout: 45_000 });
  });

  const progress = (page: Page) =>
    page.evaluate(() => {
      const section = document.querySelector("#gate");
      return section ? scrollY / (section.clientHeight - innerHeight) : -1;
    });

  test("the first screen has the times, and the layers take turns", async ({ page }) => {
    await expectTimesOnFirstScreen(page);
    await expect(page.locator('[data-layer="b"]')).toHaveJSProperty("inert", true);

    await page.evaluate(() => scrollTo({ top: document.querySelector("#gate")!.clientHeight - innerHeight, behavior: "instant" }));
    await expect(page.locator("#content")).toContainText("We want to worship Him");
    await expect(page.locator("header")).toHaveAttribute("data-theme", "paper");
    await expect(page.locator('[data-layer="a"]')).toHaveJSProperty("inert", true);
    await expect(page.locator("[data-stage]")).toBeHidden();
  });

  test("the statement waits below the header and fills while the visitor scrolls", async ({ page }) => {
    const letters = () => page.locator("#statement p[aria-hidden] div div").evaluateAll((all) => all.map((letter) => Number(getComputedStyle(letter).opacity)));
    const goTo = (screens: number) =>
      page.evaluate(async (more) => {
        scrollTo({ top: document.querySelector("#gate")!.clientHeight - innerHeight + more * innerHeight, behavior: "instant" });
        // The photos follow the scroll, so their place is right from the next frame on.
        for (let i = 0; i < 2; i += 1) await new Promise(requestAnimationFrame);
      }, screens);

    await goTo(0);
    await expect.poll(async () => Math.max(...(await letters())), { timeout: 20_000 }).toBeLessThan(0.3);
    for (const screens of [0, 0.4, 0.8]) {
      await goTo(screens);
      const clear = await page.evaluate(() => {
        const tops = [...document.querySelectorAll("[data-photo]")].map((photo) => photo.getBoundingClientRect().top);
        return Math.min(...tops) - document.querySelector("header")!.getBoundingClientRect().bottom;
      });
      expect(clear).toBeGreaterThan(8);
    }
    await goTo(0.4);
    await expect.poll(async () => (await letters()).at(0), { timeout: 20_000 }).toBe(1);
    expect((await letters()).at(-1)).toBeLessThan(0.3);
    await goTo(1.3);
    await expect.poll(async () => Math.min(...(await letters())), { timeout: 20_000 }).toBe(1);
  });

  test("the moving background can be paused", async ({ page }) => {
    await page.getByRole("button", { name: "Pause the background motion" }).click();
    await page.getByRole("button", { name: "Play the background motion" }).click();
    await expect(page.getByRole("button", { name: "Pause the background motion" })).toBeVisible();
  });

  test("one turn of the wheel plays to the front gate and rests there", async ({ page, isMobile }) => {
    test.skip(isMobile, "phones have no wheel");
    await page.mouse.move(700, 450);
    await page.mouse.wheel(0, 120);
    await expect.poll(() => progress(page), { timeout: 20_000 }).toBeCloseTo(0.42, 2);
    await page.waitForTimeout(800);
    expect(await progress(page)).toBeCloseTo(0.42, 2);
    await expect(page.locator('[data-layer="b"]')).toHaveJSProperty("inert", false);
  });

  test("swipes play through the stops on a phone, and back", async ({ page, isMobile }) => {
    test.skip(!isMobile, "needs a touch screen");
    await swipe(page, -190);
    await expect.poll(() => progress(page), { timeout: 20_000 }).toBeCloseTo(0.42, 2);
    await swipe(page, -190);
    await expect.poll(() => progress(page), { timeout: 20_000 }).toBeCloseTo(1, 2);
    await swipe(page, 190);
    await expect.poll(() => progress(page), { timeout: 20_000 }).toBeCloseTo(0.42, 2);
  });

  test("a lost graphics context brings back the static page", async ({ page, problems }) => {
    await page.evaluate(() => document.querySelector("canvas")?.getContext("webgl2")?.getExtension("WEBGL_lose_context")?.loseContext());
    await expect(gate(page)).toHaveAttribute("data-gate", "static");
    await expectTimesOnFirstScreen(page);
    problems.length = 0; // three.js reports the lost context itself
  });

  /** "Ready" only says that something was drawn. The layers taking turns shows that the scroll drives the scene. */
  const expectWorkingGate = async (page: Page) => {
    await expect(gate(page)).toHaveAttribute("data-scene", "ready", { timeout: 45_000 });
    const goTo = (share: number) => page.evaluate((at) => scrollTo({ top: at * (document.querySelector("#gate")!.clientHeight - innerHeight), behavior: "instant" }), share);
    await goTo(0);
    await expect(page.locator('[data-layer="b"]')).toBeHidden();
    await expect(page.locator('[data-layer="a"]')).toHaveJSProperty("inert", false);
    await expectTimesOnFirstScreen(page);
    await goTo(0.42);
    await expect(page.locator('[data-layer="b"]')).toBeVisible();
    await expect(page.locator('[data-layer="a"]')).toHaveJSProperty("inert", true);
    await goTo(1);
    await expect(page.locator("[data-stage]")).toBeHidden();
  };

  test("the 3D is there again after a visit to another page", async ({ page }) => {
    await gate(page).getByRole("link", { name: "Plan your Sunday" }).first().click();
    await expect(page).toHaveURL(/\/visit$/);
    // The scene cleans up half a second after it has left the page. That must not count as a failure.
    await page.waitForTimeout(1500);
    await page.getByRole("link", { name: "Beautiful Gate Worship Center, home" }).click();
    await expectWorkingGate(page);
  });

  test("the Back button returns to the same place, with the 3D above it", async ({ page }) => {
    const card = page.locator("[data-photo]").last().locator("xpath=ancestor::li").getByRole("link");
    await card.scrollIntoViewIfNeeded();
    await page.waitForTimeout(500);
    const top = () => card.evaluate((element) => element.getBoundingClientRect().top);
    const before = await top();
    await card.click();
    await expect(page).toHaveURL(/\/join/);
    await page.waitForTimeout(1500);
    await page.goBack();
    await expect(gate(page)).toHaveAttribute("data-scene", "ready", { timeout: 45_000 });
    expect(Math.abs((await top()) - before)).toBeLessThan(60);
    await expectWorkingGate(page);
  });

  test("the intro can be skipped from the keyboard", async ({ page }) => {
    const skip = page.getByRole("link", { name: "Skip the intro" });
    await skip.focus();
    await expect(skip).toBeInViewport();
    await skip.press("Enter");
    await expect.poll(() => progress(page), { timeout: 20_000 }).toBeGreaterThanOrEqual(0.99);
    await expect(page.locator("[data-stage]")).toBeHidden();
  });
});
