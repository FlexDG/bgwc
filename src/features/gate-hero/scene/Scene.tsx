"use client";

import { Canvas, type RootState } from "@react-three/fiber";
import { Suspense, useCallback, useEffect, useState, type ReactNode, type RefObject } from "react";
import { Evening } from "./Evening";
import { night } from "./materials";
import type { GateProgress } from "./progress";
import { Warmup } from "./Warmup";

type SceneProps = {
  progress: RefObject<GateProgress>;
  dpr: number;
  /** Half-size pictures of the plants and people. */
  small?: boolean;
  children: ReactNode;
  onReady?: (invalidate: () => void) => void;
  onLost?: () => void;
};

/**
 * Starts in three steps so the page can answer in between: the renderer, the pictures and models, then the first image.
 * After that it renders only when asked (`frameloop="demand"`). The camera comes in as a child.
 */
export function Scene({ progress, dpr, small = false, children, onReady, onLost }: SceneProps) {
  const [invalidate, setInvalidate] = useState<(() => void) | null>(null);
  const [warm, setWarm] = useState(false);
  const onWarm = useCallback(() => setWarm(true), []);

  useEffect(() => {
    if (warm && invalidate) onReady?.(invalidate);
  }, [warm, invalidate, onReady]);

  const onCreated = ({ gl, scene, invalidate: redraw }: RootState) => {
    scene.background = night;
    // Asking for shader errors makes the browser wait for the driver, which Warmup avoids.
    gl.debug.checkShaderErrors = process.env.NODE_ENV === "development";
    const canvas = gl.domElement;
    // Leaving the page ends the context on purpose, after the canvas is gone. Only a loss on the page is a failure.
    canvas.addEventListener("webglcontextlost", () => canvas.isConnected && onLost?.(), { once: true });
    setTimeout(() => setInvalidate(() => redraw));
  };

  return (
    <Canvas
      flat
      frameloop={warm ? "demand" : "never"}
      dpr={dpr}
      gl={{ antialias: true, alpha: false, powerPreference: "high-performance" }}
      camera={{ manual: true }}
      onCreated={onCreated}
    >
      {children}
      {invalidate && (
        <Suspense>
          <Evening progress={progress} small={small}>
            <Warmup onWarm={onWarm} />
          </Evening>
        </Suspense>
      )}
    </Canvas>
  );
}
