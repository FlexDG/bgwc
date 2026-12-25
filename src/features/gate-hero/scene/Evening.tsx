"use client";

import { useMemo, type ReactNode, type RefObject } from "react";
import { Boxes } from "./Boxes";
import { Church } from "./Church";
import { softDisc } from "./Glow";
import { People } from "./People";
import { Plants } from "./Plants";
import type { GateProgress } from "./progress";
import { useSignTexture } from "./Sign";
import { Sky } from "./Sky";
import { Street } from "./Street";
import { StringLights } from "./StringLights";
import { surroundingBoxes } from "./surroundings";
import { useSteps } from "./useSteps";
import { WelcomePath } from "./WelcomePath";

type EveningProps = { progress: RefObject<GateProgress>; small: boolean; /** Mounted when everything else is there. */ children: ReactNode };

/**
 * Everything in the picture: the church in its street just after sunset, with people going in. It is built in steps,
 * so that a phone can answer in between.
 */
export function Evening({ progress, small, children }: EveningProps) {
  const glow = useMemo(() => softDisc(), []);
  const sign = useSignTexture();
  const step = useSteps(3);
  return (
    <>
      <ambientLight color="#b3b1b4" intensity={0.78} />
      <directionalLight color="#b9c2e2" intensity={0.7} position={[-6, 8, 12]} />
      {/* Lamp light bouncing up from the pavement. */}
      <directionalLight color="#ffc48c" intensity={0.8} position={[3, -5, 9]} />
      <Sky />
      <Church progress={progress} glow={glow} sign={sign} />
      {step >= 2 && (
        <>
          <Street progress={progress} small={small} />
          <WelcomePath progress={progress} />
          <Boxes boxes={surroundingBoxes} />
          <StringLights glow={glow} />
        </>
      )}
      {step >= 3 && (
        <>
          <Plants small={small} />
          <People progress={progress} small={small} glow={glow} />
          {children}
        </>
      )}
    </>
  );
}
