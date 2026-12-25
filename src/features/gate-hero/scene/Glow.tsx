"use client";

import { useLayoutEffect, useMemo, useRef } from "react";
import { AdditiveBlending, CanvasTexture, Color, Matrix4, MeshBasicMaterial, PlaneGeometry, Quaternion, Vector3, type InstancedMesh, type Texture } from "three";
import { downlights, lamps } from "./blueprint";
import { lampGlow } from "./materials";

type Pool = { at: [number, number, number]; size: [number, number]; strength: number; lying?: boolean };

const discs: Pool[] = [
  ...lamps.map(([x, y, z]): Pool => ({ at: [x, y, z + 0.012], size: [0.95, 1.3], strength: 0.7 })),
  // On the wall at both sides of the entrance.
  { at: [-3.1, 1.25, -1.22], size: [2.3, 3], strength: 0.5 },
  { at: [0, 1.25, -1.22], size: [2.3, 3], strength: 0.5 },
  // On the pavement, spilling out under the gates.
  { at: [-2, 0.012, 1.6], size: [13, 5.4], strength: 0.42, lying: true },
  { at: [5.4, 0.012, 1.9], size: [6.4, 3.8], strength: 0.32, lying: true },
];

// Light falling down the wall from the fittings in the upper canopy: strong on the sign, faint between windows.
const strengths = [0.62, 0.62, 0.34, 0.24];
const washes = strengths.map((strength, index): Pool => {
  const [x, y] = downlights[index] ?? [0, 0];
  return { at: [x, y - 0.95, index < 2 ? 0.115 : 0.015], size: [2, 1.9], strength };
});

export function softDisc(): CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 64;
  const context = canvas.getContext("2d");
  if (context) {
    const falloff = context.createRadialGradient(32, 32, 0, 32, 32, 32);
    for (let i = 0; i <= 8; i++) {
      const level = Math.round(255 * (1 - i / 8) ** 2.2);
      falloff.addColorStop(i / 8, `rgb(${level},${level},${level})`);
    }
    context.fillStyle = falloff;
    context.fillRect(0, 0, 64, 64);
  }
  return new CanvasTexture(canvas);
}

/** A plane that shows only the lower half of the disc, so the light starts at the fitting. */
function lowerHalf(): PlaneGeometry {
  const plane = new PlaneGeometry();
  const uv = plane.getAttribute("uv");
  for (let i = 0; i < uv.count; i++) uv.setY(i, uv.getY(i) / 2);
  return plane;
}

const flat = new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), -Math.PI / 2);

type PoolsProps = { pools: Pool[]; geometry: PlaneGeometry; material: MeshBasicMaterial };

function Pools({ pools, geometry, material }: PoolsProps) {
  const mesh = useRef<InstancedMesh>(null);

  useLayoutEffect(() => {
    const matrix = new Matrix4();
    pools.forEach(({ at, size, strength, lying }, index) => {
      matrix.compose(new Vector3(...at), lying ? flat : new Quaternion(), new Vector3(size[0], size[1], 1));
      mesh.current?.setMatrixAt(index, matrix);
      mesh.current?.setColorAt(index, new Color(lampGlow).multiplyScalar(strength));
    });
    mesh.current?.computeBoundingSphere();
  }, [pools]);

  return <instancedMesh ref={mesh} args={[geometry, material, pools.length]} renderOrder={2} />;
}

/** Pools of lamp light added on top of the surfaces. Two draw calls, where real lights would cost every pixel. */
export function Glow({ glow }: { glow: Texture }) {
  const [disc, half] = useMemo(() => [new PlaneGeometry(), lowerHalf()], []);
  const material = useMemo(
    () => new MeshBasicMaterial({ map: glow, blending: AdditiveBlending, depthWrite: false, transparent: true }),
    [glow],
  );
  return (
    <>
      <Pools pools={discs} geometry={disc} material={material} />
      <Pools pools={washes} geometry={half} material={material} />
    </>
  );
}
