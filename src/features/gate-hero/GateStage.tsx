"use client";

import dynamic from "next/dynamic";
import { useCallback, useRef, useState, type ReactNode } from "react";
import { SkipLink } from "@/components/layout/SkipLink";
import { cn } from "@/lib/cn";
import { MotionToggle } from "./MotionToggle";
import { useDeviceTier } from "./useDeviceTier";

const GateLive = dynamic(() => import("./GateLive").then((module) => module.GateLive), { ssr: false });

/** Pinning adds height, so it may only begin while the visitor is still within this part of the first screen. */
const STILL_AT_TOP = 0.1;
const isAtTop = () => window.scrollY <= window.innerHeight * STILL_AT_TOP;

/** The stage was pinned earlier in this visit. Coming back, it is pinned before the first paint, so nothing moves. */
let pinnedBefore = false;

/**
 * Starts as the static page the server sent. If the device can handle it, the same markup becomes a pinned stage
 * and the 3D scene loads behind it. Any failure goes back to the static page.
 */
export function GateStage({ children }: { children: ReactNode }) {
  const root = useRef<HTMLElement>(null);
  const [stage, setStage] = useState<"static" | "live" | "ready">("static");
  const [paused, setPaused] = useState(false);
  const tier = useDeviceTier();
  const capable = tier !== null && tier !== "static";
  const live = capable && stage !== "static";

  const onLoaded = useCallback(() => {
    // Somebody already reading further down must not be pushed around. They keep the static page until they are back up.
    const pin = () => {
      if (!pinnedBefore && !isAtTop()) return;
      window.removeEventListener("scroll", pin);
      pinnedBefore = true;
      setStage((now) => (now === "static" ? "live" : now));
    };
    window.addEventListener("scroll", pin, { passive: true });
    pin();
    return () => window.removeEventListener("scroll", pin);
  }, []);
  const onReady = useCallback(() => setStage("ready"), []);

  return (
    <section
      ref={root}
      id="gate"
      data-theme="night"
      data-gate={live ? "live" : "static"}
      data-scene={live && stage === "ready" ? "ready" : undefined}
      className={cn("relative", live && "pointer-events-none z-content h-[300svh] bg-transparent md:h-[400svh] [&>*]:pointer-events-auto")}
    >
      <div data-header-top data-header-theme="sky" aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-10" />
      <SkipLink href="#statement">Skip the intro</SkipLink>
      <div data-stage className="live:sticky live:top-0 live:h-lvh live:overflow-clip live:bg-night">
        {capable && <GateLive root={root} live={live} lite={tier === "lite"} paused={paused} onLoaded={onLoaded} onReady={onReady} />}
        {children}
        <MotionToggle paused={paused} onChange={setPaused} />
      </div>
    </section>
  );
}
