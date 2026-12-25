"use client";

import { useCallback, useRef, useState } from "react";
import { buildingAspect, posters, type PosterKind } from "./posters";
import { CameraRig } from "./scene/CameraRig";
import { startProgress } from "./scene/progress";
import { Scene } from "./scene/Scene";

/** What scripts/render-posters.mjs photographs: the opening view with its margins filling the window. */
export function PosterView({ kind }: { kind: PosterKind }) {
  const progress = useRef({ ...startProgress(), lane: posters[kind].lane });
  const { left, right, top, bottom } = posters[kind].margin;
  const [across, down] = [1 + left + right, 1 + top + bottom];
  const { innerWidth, innerHeight } = typeof window === "undefined" ? { innerWidth: across, innerHeight: down } : window;
  const frame = { x: (innerWidth * left) / across, y: (innerHeight * top) / down, width: innerWidth / across, height: innerHeight / down };
  const frames = useRef({ a: frame, b: frame });
  const [drawn, setDrawn] = useState(false);
  const onReady = useCallback((invalidate: () => void) => {
    invalidate();
    requestAnimationFrame(() => requestAnimationFrame(() => setDrawn(true)));
  }, []);

  return (
    // The script sizes its window to the aspect, so nothing is cut off or added, and waits until the scene is drawn.
    <div data-poster-aspect={(buildingAspect * across) / down} data-poster-drawn={drawn} className="fixed inset-0 z-skip">
      <Scene progress={progress} dpr={1.5} onReady={onReady}>
        <CameraRig progress={progress} frames={frames} />
      </Scene>
    </div>
  );
}
