import { expect, test } from "./helpers";

test("skip link is the first stop and moves to the content", async ({ page }) => {
  await page.goto("/visit");
  await page.keyboard.press("Tab");
  const skip = page.getByRole("link", { name: "Skip to content" });
  await expect(skip).toBeFocused();
  await expect(skip).toBeInViewport();
  await page.keyboard.press("Enter");
  await expect(page.locator("#content")).toBeFocused();
});

test("menu opens, keeps focus inside, closes on Escape and gives focus back", async ({ page, isMobile }) => {
  test.skip(!isMobile, "the menu button is for small screens");
  await page.goto("/visit");
  const button = page.getByRole("button", { name: "Open menu" });
  await button.focus();
  await page.keyboard.press("Enter");
  const menu = page.getByRole("dialog", { name: "Menu" });
  await expect(menu).toBeVisible();

  for (let i = 0; i < 12; i += 1) {
    await page.keyboard.press("Tab");
    // Browser controls may take a turn; the page behind the menu never does.
    const outside = await page.evaluate(() => {
      const active = document.activeElement;
      return Boolean(active && active !== document.body && !active.closest("dialog"));
    });
    expect(outside).toBe(false);
  }

  await page.keyboard.press("Escape");
  await expect(menu).toBeHidden();
  await expect(button).toBeFocused();

  await page.keyboard.press("Enter");
  await menu.getByRole("link", { name: "Music" }).press("Enter");
  await expect(page).toHaveURL(/\/music$/);
  await expect(menu).toBeHidden();
});

test("photo viewer works by keyboard", async ({ page }) => {
  await page.goto("/gallery");
  const first = page.getByRole("button", { name: /^Open photo/ }).first();
  await first.focus();
  await page.keyboard.press("Enter");
  const viewer = page.getByRole("dialog", { name: "Photo viewer" });
  await expect(viewer).toBeVisible();
  const caption = viewer.locator("[aria-live]");
  const before = await caption.innerText();
  await page.keyboard.press("ArrowRight");
  await expect(caption).not.toHaveText(before);
  await page.keyboard.press("ArrowLeft");
  await expect(caption).toHaveText(before);
  await page.keyboard.press("Escape");
  await expect(viewer).toBeHidden();
  await expect(first).toBeFocused();
});
