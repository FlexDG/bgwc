"use client";

import type { RefObject } from "react";
import { AdaptiveQuality } from "./AdaptiveQuality";
import { CameraRig } from "./CameraRig";
import type { Frames } from "./framing";
import { Life } from "./Life";
import type { GateProgress } from "./progress";
import { Scene } from "./Scene";

type GateSceneProps = {
  progress: RefObject<GateProgress>;
  frames: RefObject<Frames>;
  /** A phone or another small device. */
  lite: boolean;
  paused: boolean;
  onReady: (invalidate: () => void) => void;
  onLost: () => void;
};

/** Everything behind the dynamic import. Phones start sharp, because the gate slats shimmer at 1x, and step down. */
export default function GateScene({ progress, frames, lite, paused, onReady, onLost }: GateSceneProps) {
  return (
    <Scene progress={progress} dpr={Math.min(window.devicePixelRatio, 1.5)} small={lite} onReady={onReady} onLost={onLost}>
      <CameraRig progress={progress} frames={frames} />
      <Life progress={progress} paused={paused} calm={lite} />
      <AdaptiveQuality progress={progress} calm={lite} />
    </Scene>
  );
}
