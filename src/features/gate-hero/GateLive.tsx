"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useLayoutEffect, type RefObject } from "react";
import { preload } from "react-dom";
import { ScrollTrigger } from "@/lib/gsap";
import { SceneBoundary } from "./SceneBoundary";
import { pictureUrl, scenePictures } from "./scene/pictures";
import { giveUpOn3d, type Tier } from "./useDeviceTier";
import { useGateTimeline } from "./useGateTimeline";
import { useStops } from "./useStops";

const GateScene = dynamic(() => import("./scene/GateScene"), { ssr: false });

type GateLiveProps = {
  root: RefObject<HTMLElement | null>;
  live: boolean;
  /** Null while WebGL is still being checked: the text already follows the scroll, the scene comes later. */
  tier: Tier | null;
  paused: boolean;
  /** The motion code has arrived. Returns its clean-up. */
  onLoaded: () => () => void;
  /** The first image of the scene is on screen. */
  onReady: () => void;
};

/** Everything that moves in the opening. Only capable devices download it, after the static page is up. */
export function GateLive({ root, live, tier, paused, onLoaded, onReady }: GateLiveProps) {
  const lite = tier === "lite";
  const { trigger, progress, frames, connectScene } = useGateTimeline(root, live);
  useStops(trigger, live);
  // Before the paint, but not during the first render: the timeline needs the section, which React attaches in between.
  useLayoutEffect(onLoaded, [onLoaded]);

  // The scene asks for its pictures one after the other, as it is built. This way they travel together, with its code.
  useEffect(() => {
    if (!live || !tier) return;
    for (const name of scenePictures) preload(pictureUrl(name, lite), { as: "fetch", crossOrigin: "anonymous" });
  }, [live, tier, lite]);

  // Pinning moves the whole page below it. Everything down there that follows the scroll has to be measured again.
  useEffect(() => {
    if (!live) return;
    // In a task of its own: measuring the whole page takes a phone a moment.
    const timer = setTimeout(() => ScrollTrigger.refresh());
    return () => {
      clearTimeout(timer);
      ScrollTrigger.refresh();
    };
  }, [live]);

  const connect = useCallback(
    (invalidate: () => void) => {
      connectScene(invalidate);
      // Two frames later the first image has been drawn.
      requestAnimationFrame(() => requestAnimationFrame(onReady));
    },
    [connectScene, onReady],
  );

  if (!live || !tier) return null;
  return (
    <div aria-hidden="true" className="absolute inset-0 z-scene">
      <SceneBoundary onError={giveUpOn3d}>
        <GateScene progress={progress} frames={frames} lite={lite} paused={paused} onReady={connect} onLost={giveUpOn3d} />
      </SceneBoundary>
    </div>
  );
}
