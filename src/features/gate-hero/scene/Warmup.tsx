"use client";

import { useThree } from "@react-three/fiber";
import { useEffect } from "react";
import { Mesh, Points, Texture, type Scene } from "three";

type WithMap = { map?: Texture | null; uniforms?: { map?: { value: unknown } } };

function texturesIn(scene: Scene): Set<Texture> {
  const found = new Set<Texture>();
  scene.traverse((object) => {
    if (!(object instanceof Mesh || object instanceof Points)) return;
    const { map, uniforms } = object.material as WithMap;
    for (const texture of [map, uniforms?.map?.value]) if (texture instanceof Texture) found.add(texture);
  });
  return found;
}

const nextTask = () => new Promise((resolve) => setTimeout(resolve));

/**
 * Lets the graphics driver build the shaders in the background, then hands it the pictures one at a time, and reports
 * when all is done. Drawing earlier would freeze a phone until then. Mount it last, so that everything is included.
 */
export function Warmup({ onWarm }: { onWarm: () => void }) {
  const { gl, scene, camera } = useThree();

  useEffect(() => {
    let mounted = true;
    const warm = async () => {
      await gl.compileAsync(scene, camera);
      for (const texture of texturesIn(scene)) {
        await nextTask();
        if (!mounted) return;
        gl.initTexture(texture);
      }
      await nextTask();
      if (mounted) onWarm();
    };
    void warm();
    return () => {
      mounted = false;
    };
  }, [gl, scene, camera, onWarm]);

  return null;
}
