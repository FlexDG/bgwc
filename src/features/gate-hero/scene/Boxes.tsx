"use client";

import { useLayoutEffect, useMemo, useRef } from "react";
import { BoxGeometry, Matrix4, Quaternion, Vector3, type InstancedMesh, type Material } from "three";
import type { Box } from "./blueprint";
import { glowing, glowingMaterial, litMaterial, paintColor } from "./materials";
import type { Span } from "./measures";

const cube = new BoxGeometry();
const middle = ([from, to]: Span) => (from + to) / 2;
const size = ([from, to]: Span) => to - from;

type InstancesProps = { boxes: Box[]; material: Material };

function Instances({ boxes, material }: InstancesProps) {
  const mesh = useRef<InstancedMesh>(null);

  useLayoutEffect(() => {
    if (!mesh.current) return;
    const matrix = new Matrix4();
    const upright = new Quaternion();
    boxes.forEach(({ paint, x, y, z }, index) => {
      matrix.compose(new Vector3(middle(x), middle(y), middle(z)), upright, new Vector3(size(x), size(y), size(z)));
      mesh.current?.setMatrixAt(index, matrix);
      mesh.current?.setColorAt(index, paintColor(paint));
    });
    mesh.current.instanceMatrix.needsUpdate = true;
    if (mesh.current.instanceColor) mesh.current.instanceColor.needsUpdate = true;
    mesh.current.computeBoundingSphere();
  }, [boxes]);

  return <instancedMesh ref={mesh} args={[cube, material, boxes.length]} />;
}

/** Any number of painted boxes in at most two draw calls. The whole building goes through here. */
export function Boxes({ boxes }: { boxes: Box[] }) {
  const [lit, shining] = useMemo(
    () => [boxes.filter((box) => !glowing.has(box.paint)), boxes.filter((box) => glowing.has(box.paint))],
    [boxes],
  );
  return (
    <>
      {lit.length > 0 && <Instances boxes={lit} material={litMaterial} />}
      {shining.length > 0 && <Instances boxes={shining} material={glowingMaterial} />}
    </>
  );
}
