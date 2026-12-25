"use client";

import { OrbitControls } from "@react-three/drei";
import { useThree } from "@react-three/fiber";
import Image from "next/image";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { PerspectiveCamera } from "three";
import { applyView } from "./scene/CameraRig";
import { fitLens, poses, type Lens, type Pose, type Rect } from "./scene/framing";
import { startProgress } from "./scene/progress";
import { Scene } from "./scene/Scene";

// Solved from the photo itself: eye level, distance and the exact lens, so the overlay lines up.
const PHOTO = { width: 1501, height: 1047, focal: 1257, cx: 750, cy: 749, turn: (23.8 * Math.PI) / 180 };
const photoPose: Pose = {
  position: [6.25, 1.4, 11.4],
  target: [6.25 - Math.sin(PHOTO.turn), 1.4, 11.4 - Math.cos(PHOTO.turn)],
};
const views = {
  photo: photoPose,
  "A, three-quarter": poses.threeQuarter,
  "B, front": poses.front,
  doorway: poses.doorway,
  free: null,
} satisfies Record<string, Pose | null>;
type ViewName = keyof typeof views;

function photoRect(width: number, height: number): Rect {
  const scale = Math.min(width / PHOTO.width, height / PHOTO.height);
  const size = { width: PHOTO.width * scale, height: PHOTO.height * scale };
  return { x: (width - size.width) / 2, y: (height - size.height) / 2, ...size };
}

function applyFreeView(camera: PerspectiveCamera, aspect: number) {
  camera.fov = 35;
  camera.aspect = aspect;
  camera.position.set(...poses.front.position);
  camera.updateProjectionMatrix();
}

function ViewerCamera({ view }: { view: ViewName }) {
  const { camera, size, invalidate } = useThree();
  useLayoutEffect(() => {
    const pose = views[view];
    const target = camera as PerspectiveCamera;
    if (!pose) {
      applyFreeView(target, size.width / size.height);
    } else {
      const rect = photoRect(size.width, size.height);
      const scale = rect.width / PHOTO.width;
      const margin = { x: size.width * 0.08, y: size.height * 0.1 };
      const lens: Lens =
        view === "photo"
          ? { scale: PHOTO.focal * scale, cx: rect.x + PHOTO.cx * scale, cy: rect.y + PHOTO.cy * scale }
          : view === "doorway"
            ? { scale: size.height, cx: size.width / 2, cy: size.height / 2 }
            : fitLens(pose, { ...margin, width: size.width - 2 * margin.x, height: size.height - 2 * margin.y });
      applyView(target, { pose, lens }, size.width, size.height);
    }
    invalidate();
  }, [camera, size, view, invalidate]);
  return view === "free" ? <OrbitControls target={poses.front.target as [number, number, number]} /> : null;
}

/** Development tool for judging the model against the photo. */
export function ModelViewer() {
  const progress = useRef(startProgress());
  const redraw = useRef<() => void>(() => {});
  const [view, setView] = useState<ViewName>("photo");
  const [overlay, setOverlay] = useState(0.5);
  const [opening, setOpening] = useState(0);
  const [dpr, setDpr] = useState(1.5);

  useEffect(() => {
    progress.current.gate = Math.min(1, opening * 2);
    progress.current.doors = Math.max(0, opening * 2 - 1);
    redraw.current();
  }, [opening]);

  return (
    <div data-theme="night" className="fixed inset-0 z-menu">
      <Scene progress={progress} dpr={dpr} onReady={(invalidate) => (redraw.current = invalidate)}>
        <ViewerCamera view={view} />
      </Scene>
      {view === "photo" && (
        <Image src="/images/church/church-exterior.jpg" alt="" fill sizes="100vw" className="pointer-events-none object-contain" style={{ opacity: overlay }} />
      )}
      <form className="absolute inset-x-0 bottom-0 flex flex-wrap items-center gap-6 bg-bg p-4">
        <label className="flex gap-2">
          Camera
          <select className="bg-panel" value={view} onChange={(event) => setView(event.target.value as ViewName)}>
            {Object.keys(views).map((name) => (
              <option key={name}>{name}</option>
            ))}
          </select>
        </label>
        <label className="flex gap-2">
          Photo
          <input type="range" min={0} max={1} step={0.05} value={overlay} onChange={(event) => setOverlay(Number(event.target.value))} />
        </label>
        <label className="flex gap-2">
          Open
          <input type="range" min={0} max={1} step={0.01} value={opening} onChange={(event) => setOpening(Number(event.target.value))} />
        </label>
        <label className="flex gap-2">
          Quality
          <select className="bg-panel" value={dpr} onChange={(event) => setDpr(Number(event.target.value))}>
            <option value={1}>Phone, stepped down (1x)</option>
            <option value={1.5}>Start (1.5x)</option>
            <option value={2}>2x</option>
          </select>
        </label>
      </form>
    </div>
  );
}
