// npm run lighthouse [-- /route ...]: mobile Lighthouse against a running production build.
// Start one first: npm run build && npm run start -- --port 3100. Reports land in .lighthouse/.
// A headless browser has no graphics card, so "/" is measured without 3D. Set LIGHTHOUSE_GPU=1 on a computer with
// one to measure the 3D version, which is what most phones get.
import { mkdir, writeFile } from "node:fs/promises";
import { chromium } from "@playwright/test";
import lighthouse from "lighthouse";

const origin = process.env.LIGHTHOUSE_ORIGIN ?? "http://localhost:3100";
const everyRoute = ["/", "/our-story", "/visit", "/music", "/gallery", "/join", "/contact"];
const routes = process.argv.length > 2 ? process.argv.slice(2) : everyRoute;
const debugPort = 9333;
const gpu = process.env.LIGHTHOUSE_GPU ? ["--enable-gpu", "--ignore-gpu-blocklist", ...(process.platform === "win32" ? ["--use-angle=d3d11"] : [])] : [];

// From docs/quality.md.
const minimum = { performance: 90, accessibility: 95, "best-practices": 95, seo: 95 };
const maximum = { "LCP s": 2.5, CLS: 0.1, "JS KB": 180 };

/** Scripts the page itself asks for. Motion and 3D code arrives later and is listed apart. */
async function firstScripts(route) {
  const html = await (await fetch(origin + route)).text();
  const tags = [...html.matchAll(/<script[^>]*\ssrc="([^"]+)"[^>]*>/g)];
  return new Set(tags.map(([, src]) => new URL(src, origin).pathname));
}

const browser = await chromium.launch({ args: [`--remote-debugging-port=${debugPort}`, ...gpu] });
await mkdir(".lighthouse", { recursive: true });
const table = {};
const failures = [];

try {
  // One after the other: parallel runs would slow each other down and spoil the numbers.
  for (const route of routes) {
    const result = await lighthouse(origin + route, { port: debugPort, output: "html", logLevel: "error" });
    if (!result) throw new Error(`No result for ${route}`);
    const { categories, audits } = result.lhr;
    await writeFile(`.lighthouse/${route.replaceAll("/", "") || "home"}.html`, String(result.report));

    const scores = Object.fromEntries(Object.keys(minimum).map((id) => [id, Math.round((categories[id]?.score ?? 0) * 100)]));
    const requests = audits["network-requests"].details.items;
    const scripts = requests.filter((request) => request.resourceType === "Script");
    const first = await firstScripts(route);
    const kilobytes = (list) => Math.round(list.reduce((sum, { transferSize }) => sum + transferSize, 0) / 1024);
    const measured = {
      "LCP s": +(audits["largest-contentful-paint"].numericValue / 1000).toFixed(2),
      CLS: +audits["cumulative-layout-shift"].numericValue.toFixed(3),
      "JS KB": kilobytes(scripts.filter(({ url }) => first.has(new URL(url).pathname))),
    };
    table[route] = { ...scores, ...measured, "later JS KB": kilobytes(scripts) - measured["JS KB"], "FCP s": +(audits["first-contentful-paint"].numericValue / 1000).toFixed(2), "TBT ms": Math.round(audits["total-blocking-time"].numericValue) };

    for (const [id, limit] of Object.entries(minimum)) if (scores[id] < limit) failures.push(`${route} ${id} ${scores[id]}, needs ${limit}`);
    for (const [id, limit] of Object.entries(maximum)) if (measured[id] > limit) failures.push(`${route} ${id} ${measured[id]}, limit ${limit}`);
    for (const audit of Object.values(audits)) {
      const inScores = ["accessibility", "best-practices", "seo"].some((id) => categories[id]?.auditRefs.some((ref) => ref.id === audit.id && ref.weight > 0));
      if (inScores && audit.score !== null && audit.score < 1) console.log(`${route}: ${audit.title}`);
    }
  }
} finally {
  await browser.close();
}

console.table(table);
if (failures.length) {
  console.error(`Over budget:\n  ${failures.join("\n  ")}`);
  process.exitCode = 1;
}
