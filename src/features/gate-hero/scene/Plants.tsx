"use client";

import { useMemo } from "react";
import { cutoutGeometry, cutoutMaterial, sendCutouts, writeCutout } from "./cutout";
import { plants } from "./planting";
import { useSceneTexture } from "./useSceneTexture";

/** Every tree and hedge: real plants, photographed from 3D scans (see docs/assets.md), in one draw call. */
export function Plants({ small }: { small: boolean }) {
  const map = useSceneTexture(small ? "plants-small.avif" : "plants.avif");
  const material = useMemo(() => cutoutMaterial(map), [map]);
  const geometry = useMemo(() => {
    const made = cutoutGeometry(plants.length);
    plants.forEach((plant, index) => writeCutout(made, index, plant));
    sendCutouts(made);
    return made;
  }, []);
  // Its real size is only known to the shader, so three.js must not decide that it is out of sight.
  return <mesh geometry={geometry} material={material} frustumCulled={false} renderOrder={1} />;
}
