import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { copy } from "@/content/copy";
import { storySteps } from "@/content/home";
import { media } from "@/content/media";
import { ministries } from "@/content/ministries";
import { people } from "@/content/people";
import { story, timeline } from "@/content/story";
import * as content from "@/lib/content";

const doc = readFileSync("docs/content.md", "utf8").replace(/\r\n/g, "\n");
const section = (title: string) => doc.split(`\n## ${title}`)[1]?.split("\n## ")[0] ?? "";
const rows = (title: string) =>
  section(title)
    .split("\n")
    .filter((line) => line.startsWith("|"))
    .slice(2)
    .map((line) => line.split("|").slice(1, -1).map((cell) => cell.trim()));

describe("text matches docs/content.md", () => {
  const paragraphs = section("How it started (verbatim)").split("\n\n").slice(1).map((line) => line.trim()).filter(Boolean);

  it("story", () => {
    expect(`### ${story.title}`).toBe(paragraphs[0]);
    expect(story.paragraphs).toEqual(paragraphs.slice(1));
    expect(story.paragraphs[story.whoWeAreFrom]).toMatch(/^Today, as we look back/);
  });

  it("excerpts on the home page and about people come from the story", () => {
    const whole = story.paragraphs.join("\n");
    for (const { text } of storySteps) expect(whole).toContain(text);
    for (const { excerpt } of people) expect(whole).toContain(excerpt);
  });

  it("timeline", () => {
    expect(timeline.map(({ when, what }) => [when, what])).toEqual(rows("Timeline (facts taken from the story)"));
  });

  it("songs", async () => {
    const listed = [...section("Original songs (all coming soon)").matchAll(/^\d+\. (.+)$/gm)].map(([, title]) => title);
    expect((await content.getSongs()).map(({ title }) => title)).toEqual(listed);
  });

  it("services", async () => {
    expect((await content.getServices()).map(({ name, time }) => [name, time])).toEqual(rows("Sunday schedule"));
  });

  it("yearly visions", async () => {
    const written = (await content.getVisions()).map((v) => [String(v.year), v.theme, `"${v.verse}" ${v.reference}`]);
    expect(written).toEqual(rows("Yearly vision (transcribed from the church's artwork)"));
  });

  it("ministries, in the order of their cards", () => {
    expect(ministries.map(({ name, description }) => [name, description])).toEqual(rows("Ministries"));
  });

  it("address and slogan", async () => {
    const { address, slogan, sloganWords, facebook } = await content.getSite();
    expect(doc).toContain(`${address.line1}, ${address.line2}, ${address.city}, ${address.region} ${address.postalCode}`);
    expect(doc).toContain(slogan);
    expect(slogan.endsWith(` ${sloganWords.join(" ")}.`)).toBe(true);
    expect(doc).toContain(facebook);
  });
});

describe("content passes its schemas", () => {
  const getters = Object.entries(content).filter(([name]) => name.startsWith("get") && name !== "getPhoto");

  it.each(getters)("%s", async (_, get) => {
    await expect((get as () => Promise<unknown>)()).resolves.toBeDefined();
  });

  it("the 24-hour start time matches the time people read", async () => {
    for (const { time, start } of await content.getServices()) {
      const [clock = "", half] = time.split(" ");
      const [hour = 0, minute = 0] = clock.split(":").map(Number);
      const hour24 = (hour % 12) + (half === "PM" ? 12 : 0);
      expect(start).toBe(`${String(hour24).padStart(2, "0")}:${String(minute).padStart(2, "0")}`);
    }
  });

  it("written copy keeps its draft marker", () => {
    for (const line of Object.values(copy)) expect(line).toEqual({ text: expect.any(String), draft: expect.any(Boolean) });
    for (const ministry of ministries) expect(ministry.draft).toBeTypeOf("boolean");
  });
});

describe("photos", () => {
  const files = readdirSync("public/images/church").map((file) => file.replace(/\.jpg$/, ""));
  const published = Object.keys(media).filter((key) => media[key]?.publish);

  it("public/ holds the published photos and nothing that is held back", () => {
    expect(files.toSorted()).toEqual(published.toSorted());
  });

  it("a held photo is replaced by its stand-in or left out", async () => {
    const held = Object.keys(media).find((key) => !media[key]?.publish);
    if (!held) return;
    expect(await content.getPhoto(held)).toBeNull();
    expect((await content.getPhoto(held, "church-interior"))?.key).toBe("church-interior");
  });

  it("an unknown photo stops the build", async () => {
    await expect(content.getPhoto("no-such-photo")).rejects.toThrow(/not registered/);
  });
});
