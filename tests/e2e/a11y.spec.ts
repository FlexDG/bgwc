import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";
import { expect, routes, test, walkDown } from "./helpers";

async function seriousProblems(page: Page) {
  const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"]).analyze();
  return violations
    .filter(({ impact }) => impact === "serious" || impact === "critical")
    .map(({ id, nodes }) => ({ id, nodes: nodes.map(({ target, failureSummary }) => `${target.join(" ")}: ${failureSummary}`) }));
}

for (const route of [...routes, "/no-such-page"]) {
  test(`axe: ${route}`, async ({ page, problems }) => {
    await page.goto(route);
    await walkDown(page);
    expect(await seriousProblems(page)).toEqual([]);
    if (route === "/no-such-page") problems.length = 0;
  });
}

test("axe: open menu", async ({ page, isMobile }) => {
  test.skip(!isMobile, "the menu button is for small screens");
  await page.goto("/visit");
  await page.getByRole("button", { name: "Open menu" }).click();
  expect(await seriousProblems(page)).toEqual([]);
});

test("axe: open photo", async ({ page }) => {
  await page.goto("/gallery");
  await page.getByRole("button", { name: /^Open photo/ }).first().click();
  expect(await seriousProblems(page)).toEqual([]);
});
