"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef, type RefObject } from "react";
import type { PerspectiveCamera } from "three";
import { viewAt, type Frames, type Lens, type Pose } from "./framing";
import type { GateProgress } from "./progress";

const NEAR = 0.1;
const FAR = 90;
const LEAN = { turn: 0.05, rise: 0.5 };
/** Share of the remaining way the camera covers in a second. */
const FOLLOW = 2.4;

/** Sets the lens directly, because a normal fov cannot shift the building off centre without turning the camera. */
export function applyView(camera: PerspectiveCamera, { pose, lens }: { pose: Pose; lens: Lens }, width: number, height: number) {
  camera.position.set(...pose.position);
  camera.lookAt(...pose.target);
  camera.updateMatrixWorld();
  camera.projectionMatrix.set(
    (2 * lens.scale) / width, 0, 1 - (2 * lens.cx) / width, 0,
    0, (2 * lens.scale) / height, (2 * lens.cy) / height - 1, 0,
    0, 0, -(FAR + NEAR) / (FAR - NEAR), (-2 * FAR * NEAR) / (FAR - NEAR),
    0, 0, -1, 0,
  );
  camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
}

type CameraRigProps = {
  progress: RefObject<GateProgress>;
  frames: RefObject<Frames>;
};

/** Follows the scroll, and leans a little towards the mouse so the street has depth while nothing scrolls. */
export function CameraRig({ progress, frames }: CameraRigProps) {
  const size = useThree((state) => state.size);
  const wish = useRef({ turn: 0, rise: 0 });
  const lean = useRef({ turn: 0, rise: 0 });

  useEffect(() => {
    const follow = ({ clientX, clientY, pointerType }: PointerEvent) => {
      if (pointerType !== "mouse") return;
      wish.current = { turn: (clientX / innerWidth - 0.5) * 2 * LEAN.turn, rise: (0.5 - clientY / innerHeight) * 2 * LEAN.rise };
    };
    window.addEventListener("pointermove", follow, { passive: true });
    return () => window.removeEventListener("pointermove", follow);
  }, []);

  useFrame(({ camera }, delta) => {
    const share = 1 - Math.exp(-FOLLOW * Math.min(delta, 0.1));
    lean.current.turn += (wish.current.turn - lean.current.turn) * share;
    lean.current.rise += (wish.current.rise - lean.current.rise) * share;
    const view = viewAt(progress.current, frames.current, size, lean.current);
    applyView(camera as PerspectiveCamera, view, size.width, size.height);
  });

  return null;
}
