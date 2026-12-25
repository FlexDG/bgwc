import { describe, expect, it } from "vitest";
import { getServices, getSite } from "@/lib/content";
import { directionsUrl } from "@/lib/links";
import { initialPlayer, playerReducer, type PlayerAction, type PlayerState } from "@/lib/player";
import { churchJsonLd } from "@/lib/structured-data";

describe("song player", () => {
  const songs = [{ title: "One", src: "/audio/one.mp3" }, { title: "Two" }, { title: "Three", src: "/audio/three.mp3" }];
  const reduce = playerReducer(songs);
  const run = (actions: PlayerAction[], from: PlayerState = initialPlayer) => actions.reduce(reduce, from);

  it("plays and pauses", () => {
    expect(run([{ type: "play" }])).toEqual({ index: 0, playing: true });
    expect(run([{ type: "play" }, { type: "pause" }])).toEqual({ index: 0, playing: false });
  });

  it("goes around at both ends", () => {
    expect(run([{ type: "previous" }]).index).toBe(2);
    expect(run([{ type: "next" }, { type: "next" }, { type: "next" }]).index).toBe(0);
  });

  it("never claims to play a song that has no recording", () => {
    expect(run([{ type: "play" }, { type: "next" }])).toEqual({ index: 1, playing: false });
    expect(run([{ type: "select", index: 1 }])).toEqual({ index: 1, playing: false });
    expect(run([{ type: "next" }, { type: "play" }]).playing).toBe(false);
  });

  it("ignores a song that does not exist", () => {
    expect(run([{ type: "select", index: 9 }])).toBe(initialPlayer);
  });
});

describe("links and search data", () => {
  it("opens directions on the written address", async () => {
    const url = new URL(directionsUrl(await getSite()));
    expect(url.host).toBe("www.google.com");
    expect(url.searchParams.get("query")).toContain("Lot 14 Block 04 Beverly Ville Subdivision");
  });

  it("publishes only what we know, and cannot close its script tag", async () => {
    const site = await getSite();
    const json = churchJsonLd({ ...site, slogan: "</script>", name: "</script><b>" }, await getServices());
    expect(json).not.toContain("<");
    const data = JSON.parse(json);
    expect(data).not.toHaveProperty("telephone");
    expect(data).not.toHaveProperty("email");
    expect(data).not.toHaveProperty("openingHours");
    expect(data.event.map((event: { eventSchedule: { startTime: string } }) => event.eventSchedule.startTime)).toEqual(["10:00:00", "13:00:00", "18:00:00"]);
  });
});
