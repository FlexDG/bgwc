"use client";

import { useCallback, useRef, type RefObject } from "react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { setSectionHeaderTheme } from "@/lib/header-theme";
import { doorwayOnScreen, openingClip, viewAt, type Frames } from "./scene/framing";
import { startProgress } from "./scene/progress";
import { laneFor } from "./scene/road";
import { frontIsOut, inFront, inWhite, layerAt, letterOrder, toFront, toWhite } from "./timeline";

const nothing = () => {};
const unmeasured = { x: 0, y: 0, width: 1, height: 1 };

/** Ties the scroll position to the text layers, the camera and the opening. The scene reads the returned refs. */
export function useGateTimeline(root: RefObject<HTMLElement | null>, live: boolean) {
  const trigger = useRef<ScrollTrigger | null>(null);
  const progress = useRef(startProgress());
  const frames = useRef<Frames>({ a: unmeasured, b: unmeasured });
  const redraw = useRef(nothing);

  useGSAP(
    (_, contextSafe) => {
      const section = root.current;
      if (!live || !section || !contextSafe) return;
      const one = (name: string) => section.querySelector<HTMLElement>(name);
      const all = (name: string) => gsap.utils.toArray<HTMLElement>(name, section);
      const [layerA, layerB, stage] = [one('[data-layer="a"]'), one('[data-layer="b"]'), one("[data-stage]")];
      if (!layerA || !layerB || !stage) return;
      const scene = progress.current;
      const letters = all("[data-letter]");
      const captions = all("[data-caption]");
      const shuffled = letterOrder.flatMap((index) => letters[index] ?? []);

      const measure = () => {
        const origin = stage.getBoundingClientRect();
        const rect = (name: string) => {
          const box = one(name)?.getBoundingClientRect() ?? origin;
          return { x: box.x - origin.x, y: box.y - origin.y, width: box.width, height: box.height };
        };
        frames.current = { a: rect('[data-frame="a"]'), b: rect('[data-frame="b"]') };
        scene.lane = laneFor(frames.current.b, rect("[data-wordmark]"), rect("[data-times]").y);
      };

      const sync = ({ progress: at }: { progress: number }) => {
        const layer = layerAt(at);
        layerA.inert = layer !== "a";
        layerB.inert = layer !== "b";
        layerB.style.visibility = frontIsOut(at) ? "visible" : "hidden";
        setSectionHeaderTheme(section, at >= inWhite(toWhite.header).at ? "paper" : "sky");

        const size = { width: stage.clientWidth, height: stage.clientHeight };
        const view = viewAt(scene, frames.current, size);
        stage.style.clipPath = scene.white > 0 ? openingClip(doorwayOnScreen(view.pose, view.lens), size, scene.white) : "";
        // Fully open: nothing may lie over the page any more.
        stage.style.visibility = scene.white < 1 ? "" : "hidden";
        redraw.current();
      };

      /** Splits a window over several elements so they follow each other. */
      const spread = ({ at, duration }: { at: number; duration: number }, count: number, overlap = 0.5) => {
        const each = duration / (1 + (count - 1) * overlap);
        return { at, duration: each, stagger: each * overlap };
      };
      const timeline = gsap.timeline({ defaults: { ease: "none" }, paused: true });
      const add = (target: gsap.TweenTarget, vars: gsap.TweenVars, { at, ...time }: { at: number; duration: number; stagger?: number }) =>
        timeline.to(target, { ...vars, ...time }, at);

      gsap.set(letters, { yPercent: 118 });
      gsap.set(captions, { yPercent: 110 });

      add("[data-title]", { yPercent: -112, ease: "site.in" }, inFront(toFront.copyOut));
      add("[data-body]", { yPercent: 112, ease: "site.in" }, inFront(toFront.copyOut));
      add("[data-card]", { yPercent: 140, ease: "site.in" }, spread(inFront(toFront.copyOut), 3, 0.25));
      add(scene, { orbit: 1 }, inFront(toFront.camera));
      add(shuffled, { yPercent: 0, ease: "site.out" }, spread(inFront(toFront.letters), shuffled.length, 0.18));
      add(scene, { path: 1 }, inFront(toFront.path));
      add(captions, { yPercent: 0, ease: "power2.out" }, spread(inFront(toFront.captions), captions.length));

      add(captions, { yPercent: 110, ease: "site.in" }, inWhite(toWhite.frontOut));
      add(letters, { yPercent: 118, ease: "site.in" }, spread(inWhite(toWhite.frontOut), letters.length, 0.15));
      add(scene, { dolly: 1, ease: "sine.inOut" }, inWhite(toWhite.camera));
      add(scene, { gate: 1, ease: "sine.inOut" }, inWhite(toWhite.gate));
      add(scene, { doors: 1, ease: "sine.inOut" }, inWhite(toWhite.doors));
      // Ends the timeline too, which keeps it exactly as long as the scroll.
      add(scene, { white: 1, ease: "power2.in" }, inWhite(toWhite.opening));

      measure();
      trigger.current = ScrollTrigger.create({
        trigger: section,
        start: "top top",
        end: "bottom bottom",
        animation: timeline,
        scrub: true,
        onUpdate: sync,
        onRefresh: contextSafe((self: ScrollTrigger) => {
          measure();
          sync(self);
        }),
      });

      return () => {
        trigger.current = null;
        redraw.current = nothing;
        layerA.inert = layerB.inert = false;
        layerB.style.visibility = stage.style.visibility = stage.style.clipPath = "";
        delete section.dataset.headerTheme;
        Object.assign(scene, startProgress());
      };
    },
    { scope: root, dependencies: [live], revertOnUpdate: true },
  );

  const connectScene = useCallback((invalidate: () => void) => {
    redraw.current = invalidate;
    invalidate();
  }, []);

  return { trigger, progress, frames, connectScene };
}
