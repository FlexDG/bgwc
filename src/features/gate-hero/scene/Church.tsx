"use client";

import type { RefObject } from "react";
import type { CanvasTexture, Texture } from "three";
import { Boxes } from "./Boxes";
import { churchBoxes } from "./blueprint";
import { Doors } from "./Doors";
import { Gate } from "./Gate";
import { Glow } from "./Glow";
import type { GateProgress } from "./progress";
import { Sign } from "./Sign";

type ChurchProps = { progress: RefObject<GateProgress>; glow: Texture; sign: CanvasTexture };

/** The building itself, matched to the photo. Evening.tsx puts it in its street. */
export function Church({ progress, glow, sign }: ChurchProps) {
  return (
    <>
      <Boxes boxes={churchBoxes} />
      <Gate progress={progress} />
      <Doors progress={progress} />
      <Sign texture={sign} />
      <Glow glow={glow} />
    </>
  );
}
