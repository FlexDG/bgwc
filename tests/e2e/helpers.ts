import { test as base, expect, type Page } from "@playwright/test";

export const routes = ["/", "/our-story", "/visit", "/music", "/gallery", "/join", "/contact"];

type Fixtures = { problems: string[] };

/** Collects everything the browser complains about, CSP violations included. The test fails if any is left. */
export const test = base.extend<Fixtures>({
  problems: [
    async ({ page }, use) => {
      const problems: string[] = [];
      page.on("console", (message) => {
        if (message.type() === "error") problems.push(message.text());
      });
      page.on("pageerror", (error) => problems.push(error.message));
      page.on("requestfailed", (request) => {
        // Leaving a page cancels its requests; that is not a fault.
        if (request.failure()?.errorText !== "net::ERR_ABORTED") problems.push(`${request.url()} failed`);
      });
      await use(problems);
      expect(problems).toEqual([]);
    },
    { auto: true },
  ],
});

export { expect };

/** Scrolls to the end in steps, so that lazy photos load and scroll effects run. */
export async function walkDown(page: Page) {
  await page.evaluate(async () => {
    for (let y = 0; y < document.documentElement.scrollHeight; y += innerHeight * 0.8) {
      scrollTo({ top: y, behavior: "instant" });
      await new Promise((resolve) => setTimeout(resolve, 60));
    }
  });
}

/**
 * Test machines draw WebGL in software, which the site refuses on purpose. This hides the renderer's name.
 * Init scripts do not reach workers, so the worker check is taken away and the page checks by itself.
 */
export async function pretendRealGpu(page: Page) {
  await page.addInitScript(() => {
    Reflect.deleteProperty(window, "OffscreenCanvas");
    const { getParameter } = WebGL2RenderingContext.prototype;
    WebGL2RenderingContext.prototype.getParameter = function (name: number) {
      const value: unknown = getParameter.call(this, name);
      return typeof value === "string" && /swiftshader/i.test(value) ? "Test GPU" : value;
    };
  });
}

export async function withoutWebgl(page: Page) {
  await page.addInitScript(() => {
    Reflect.deleteProperty(window, "OffscreenCanvas");
    const { getContext } = HTMLCanvasElement.prototype;
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, type: string, ...rest: unknown[]) {
      return type.startsWith("webgl") ? null : Reflect.apply(getContext, this, [type, ...rest]);
    } as typeof getContext;
  });
}

/** A finger dragged over the middle of the screen and lifted. Negative goes further down the page. */
export async function swipe(page: Page, distance: number) {
  const devtools = await page.context().newCDPSession(page);
  const touch = (type: "touchStart" | "touchMove" | "touchEnd", y?: number) =>
    devtools.send("Input.dispatchTouchEvent", { type, touchPoints: y === undefined ? [] : [{ x: 180, y }] });
  const start = 370 - distance / 2;
  await touch("touchStart", start);
  for (let i = 1; i <= 12; i += 1) {
    await touch("touchMove", start + (distance * i) / 12);
    await page.waitForTimeout(16);
  }
  await touch("touchEnd");
  await devtools.detach();
}
