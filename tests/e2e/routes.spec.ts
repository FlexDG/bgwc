import type { Page } from "@playwright/test";
import { expect, routes, test, walkDown } from "./helpers";

/** Photos further along a swipe row are lazy and may rightly not have loaded, so only the visible column counts. */
const brokenPhotos = (page: Page) =>
  page.evaluate(() =>
    [...document.images]
      .filter((image) => {
        const { left, right, width } = image.getBoundingClientRect();
        const inColumn = width > 0 && left < innerWidth && right > 0;
        return inColumn && (!image.complete || image.naturalWidth === 0);
      })
      .map((image) => image.src),
  );

for (const route of routes) {
  test(`${route} loads completely and without complaints`, async ({ page }) => {
    const response = await page.goto(route);
    expect(response?.status()).toBe(200);
    await expect(page.locator("h1")).toHaveCount(1);
    await expect(page).toHaveTitle(/Beautiful Gate Worship Center/);

    await walkDown(page);
    await expect.poll(() => brokenPhotos(page), { timeout: 20_000 }).toEqual([]);
  });

  test(`${route} fits a 320px screen`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto(route);
    await walkDown(page);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  });
}

test("every page carries the security headers", async ({ request }) => {
  const headers = (await request.get("/")).headers();
  expect(headers["content-security-policy"]).toContain("frame-ancestors 'none'");
  expect(headers["content-security-policy"]).not.toContain("unsafe-eval");
  expect(headers["strict-transport-security"]).toBeTruthy();
  expect(headers["x-content-type-options"]).toBe("nosniff");
  expect(headers).not.toHaveProperty("x-powered-by");
});

test("internal links all lead somewhere", async ({ page, request }) => {
  const links = new Set<string>();
  for (const route of routes) {
    await page.goto(route);
    const found = await page.locator('a[href^="/"]').evaluateAll((all) => all.map((link) => link.getAttribute("href") ?? ""));
    found.forEach((href) => links.add(href));
  }
  for (const link of links) {
    const response = await request.get(link);
    expect(response.status(), link).toBe(200);
    const hash = link.split("#")[1];
    if (hash) expect(await response.text(), link).toContain(`id="${hash}"`);
  }
});

test.describe("missing pages", () => {
  for (const path of ["/no-such-page", "/dev/model"]) {
    test(`${path} answers 404 with the service times and a way back`, async ({ page, problems }) => {
      const response = await page.goto(path);
      expect(response?.status()).toBe(404);
      await expect(page.getByRole("main")).toContainText("10:00 AM");
      await expect(page.getByRole("link", { name: "Go to the home page" })).toBeVisible();
      problems.length = 0; // the browser logs the 404 itself
    });
  }
});
