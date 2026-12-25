import type { Page } from "@playwright/test";
import { expect, test, withoutWebgl } from "./helpers";

// The gate does not matter here, so it stays static.
test.beforeEach(({ page }) => withoutWebgl(page));

const look = (page: Page) =>
  page.evaluate(() => {
    const section = document.querySelector<HTMLElement>("#slogan")!;
    const shown = (selector: string) => [...section.querySelectorAll(selector)].map((element) => Number(getComputedStyle(element).opacity));
    const box = (elements: Element[]) => {
      const all = elements.map((element) => element.getBoundingClientRect());
      return { left: Math.min(...all.map((r) => r.left)), right: Math.max(...all.map((r) => r.right)), top: Math.min(...all.map((r) => r.top)), bottom: Math.max(...all.map((r) => r.bottom)) };
    };
    const words = [...section.querySelectorAll("[data-word]")].map((word) => box([...word.children]));
    const sentence = box([...section.querySelectorAll("[data-step]")]);
    return {
      steps: shown("[data-step]"),
      letters: shown("[data-letter]"),
      light: Number.parseFloat(section.querySelector<HTMLElement>("[data-light]")!.style.clipPath.slice(7)),
      parts: [sentence, ...words],
      header: document.querySelector("header")!.getBoundingClientRect().bottom,
      theme: document.querySelector("header")!.dataset.theme,
    };
  });

/** Scrolls to a place counted in screens from where the section stands still. */
const goTo = (page: Page, screens: number) =>
  page.evaluate(async (more) => {
    // Photos further up may still be loading, so the place is looked up again on the next frame.
    for (let i = 0; i < 3; i += 1) {
      scrollTo({ top: document.querySelector("#slogan")!.getBoundingClientRect().top + scrollY + more * innerHeight, behavior: "instant" });
      await new Promise(requestAnimationFrame);
    }
  }, screens);

test("the slogan stands between the cards and the story, and is read out once", async ({ page }) => {
  await page.goto("/");
  const order = await page.locator("main section").evaluateAll((all) => all.map((section) => section.id || section.getAttribute("aria-labelledby") || (section.querySelector("[data-photo]") ? "cards" : "")));
  expect(order.slice(order.indexOf("cards"), order.indexOf("cards") + 3)).toEqual(["cards", "slogan", "story-title"]);
  // By role, because that leaves out what screen readers do not get.
  await expect(page.locator("main").getByRole("paragraph").filter({ hasText: "It has never been about us. It has always been about the Lord Jesus Christ." })).toHaveCount(1);
});

test("light, then the sentence, then the great words, and back again", async ({ page }) => {
  await page.goto("/");
  await goTo(page, -0.6);
  await expect.poll(async () => Math.max(...(await look(page)).steps), { timeout: 20_000 }).toBe(0);
  expect((await look(page)).light).toBe(0);

  await goTo(page, 0.08);
  await expect.poll(async () => Math.min(...(await look(page)).steps)).toBe(1);
  const start = await look(page);
  expect(start.light).toBeGreaterThan(25);
  expect(start.letters.filter((opacity) => opacity === 1)).toHaveLength(0);
  expect(start.theme).toBe("paper");

  await goTo(page, 0.85);
  await expect.poll(async () => Math.min(...(await look(page)).letters)).toBe(1);
  const full = await look(page);
  expect(full.light).toBeGreaterThan(70.7);
  await expect(page.locator("header")).toHaveAttribute("data-theme", "gold");

  await goTo(page, -0.6);
  await expect.poll(async () => Math.max(...(await look(page)).steps)).toBe(0);
});

for (const reducedMotion of ["reduce", "no-preference"] as const) {
  test(`everything is on the screen at once and nothing touches (motion: ${reducedMotion})`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion });
    await page.goto("/");
    // Without motion the section is one screen tall and complete from the start.
    await goTo(page, reducedMotion === "reduce" ? 0 : 0.88);
    await expect.poll(async () => Math.min(...(await look(page)).letters, ...(await look(page)).steps), { timeout: 20_000 }).toBe(1);
    await expect(page.locator("header")).toHaveAttribute("data-theme", "gold");
    const { parts, header } = await look(page);
    const { width, height } = page.viewportSize()!;
    parts.forEach((part, index) => {
      expect(part.top).toBeGreaterThan(header);
      expect(part.bottom).toBeLessThan(height);
      expect(part.left).toBeGreaterThanOrEqual(0);
      expect(part.right).toBeLessThanOrEqual(width);
      for (const other of parts.slice(index + 1)) {
        expect(part.left < other.right && other.left < part.right && part.top < other.bottom && other.top < part.bottom).toBe(false);
      }
    });
  });
}
