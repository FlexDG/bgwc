// npm run posters: photographs the 3D scene for the first moment and for visitors without 3D. Needs `npm run dev`.
import { mkdir, writeFile } from "node:fs/promises";
import { chromium } from "@playwright/test";
import sharp from "sharp";

const ORIGIN = process.env.POSTER_ORIGIN ?? "http://localhost:3000";
const OUT = "public/images/hero";
const PREVIEWS = "src/features/gate-hero/previews.json";
/** Final width in pixels. next/image makes the smaller ones. */
const widths = { wide: 3840, tall: 1600 };

/** A few pixels of each picture, small enough to travel inside the page. */
const previews = {};

const browser = await chromium.launch({ args: ["--ignore-gpu-blocklist"] });
try {
  await mkdir(OUT, { recursive: true });
  for (const [kind, width] of Object.entries(widths)) {
    const page = await browser.newPage({ viewport: { width, height: 1000 } });
    const open = async () => {
      await page.goto(`${ORIGIN}/dev/model?poster=${kind}`);
      // A picture taken too early would be black, so without a drawn scene this stops and the old file stays.
      await page.locator('[data-poster-drawn="true"]').waitFor({ timeout: 60_000 });
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(1000);
    };
    await open();
    const aspect = Number(await page.locator("[data-poster-aspect]").getAttribute("data-poster-aspect"));
    await page.setViewportSize({ width, height: Math.round(width / aspect) });
    await open();
    await page.addStyleTag({ content: "nextjs-portal { display: none }" });
    const shot = await page.screenshot();
    const file = `${OUT}/evening-${kind}.jpg`;
    const { height, size } = await sharp(shot).resize({ width }).jpeg({ quality: 88, mozjpeg: true }).toFile(file);
    const tiny = await sharp(shot).resize({ width: kind === "wide" ? 24 : 12 }).webp({ quality: 60 }).toBuffer();
    previews[kind] = `data:image/webp;base64,${tiny.toString("base64")}`;
    console.log(`Wrote ${file}, ${width}x${height}, ${Math.round(size / 1024)} KB`);
    await page.close();
  }
  await writeFile(PREVIEWS, `${JSON.stringify(previews, null, 2)}\n`);
} finally {
  await browser.close();
}
