"use client";

import dynamic from "next/dynamic";
import { useCallback, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { SkipLink } from "@/components/layout/SkipLink";
import { canPin } from "./canPin";
import { FirstPaintScript } from "./FirstPaintScript";
import { MotionToggle } from "./MotionToggle";
import { useDeviceTier } from "./useDeviceTier";

const GateLive = dynamic(() => import("./GateLive").then((module) => module.GateLive), { ssr: false });

/** Pinning adds height, so later on it may only begin while the visitor is within this part of the first screen. */
const STILL_AT_TOP = 0.1;
const isAtTop = () => window.scrollY <= window.innerHeight * STILL_AT_TOP;

/**
 * A pinned stage from the first paint on where the 3D will probably run, otherwise the static page the server sent.
 * The 3D scene loads behind the same markup. Any failure goes back to the static page.
 */
export function GateStage({ children }: { children: ReactNode }) {
  const root = useRef<HTMLElement>(null);
  const [pinned, setPinned] = useState(false);
  const [ready, setReady] = useState(false);
  const [paused, setPaused] = useState(false);
  const tier = useDeviceTier();
  const live = pinned && tier !== "static";

  useLayoutEffect(() => {
    if (root.current?.dataset.gate === "live" || canPin()) setPinned(true);
  }, []);

  // The static page is shorter. Whoever was inside the stage must not find themselves in the middle of the page.
  useLayoutEffect(() => {
    const section = root.current;
    if (!live || !section) return;
    const { offsetHeight } = section;
    return () => {
      setReady(false);
      const leavingThePage = section.dataset.gate === "live";
      if (!leavingThePage && window.scrollY < offsetHeight) window.scrollTo({ top: 0, behavior: "instant" });
    };
  }, [live]);

  const onLoaded = useCallback(() => {
    // Somebody already reading further down must not be pushed around. They keep the static page until they are back up.
    const pin = () => {
      if (!isAtTop()) return;
      window.removeEventListener("scroll", pin);
      setPinned(true);
    };
    window.addEventListener("scroll", pin, { passive: true });
    pin();
    return () => window.removeEventListener("scroll", pin);
  }, []);
  const onReady = useCallback(() => setReady(true), []);

  return (
    <section
      ref={root}
      id="gate"
      data-theme="night"
      data-gate={live ? "live" : "static"}
      data-scene={live && ready ? "ready" : undefined}
      className="relative"
      suppressHydrationWarning
    >
      <FirstPaintScript />
      <div data-header-top data-header-theme="sky" aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-10" />
      <SkipLink href="#statement">Skip the intro</SkipLink>
      <div data-stage className="live:sticky live:top-0 live:h-lvh live:overflow-clip live:bg-night">
        {tier !== "static" && <GateLive root={root} live={live} tier={tier} paused={paused} onLoaded={onLoaded} onReady={onReady} />}
        {children}
        <MotionToggle paused={paused} onChange={setPaused} />
      </div>
    </section>
  );
}
