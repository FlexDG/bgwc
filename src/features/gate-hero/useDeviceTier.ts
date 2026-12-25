"use client";

import { useSyncExternalStore } from "react";
import { hasGoodWebgl } from "./hasGoodWebgl";

export type Tier = "static" | "lite" | "full";

export type Device = {
  reducedMotion: boolean;
  saveData: boolean;
  /** False without WebGL2, or when only slow software rendering is available. */
  goodWebgl: boolean;
  memory?: number;
  cores?: number;
  width: number;
};

export function pickTier(device: Device): Tier {
  if (device.reducedMotion || device.saveData || !device.goodWebgl) return "static";
  const small = (device.memory ?? 8) <= 4 || (device.cores ?? 8) <= 4 || device.width < 768;
  return small ? "lite" : "full";
}

const reducedMotion = "(prefers-reduced-motion: reduce)";

/** Undefined until somebody asked, null while the answer is on its way. */
let webgl: boolean | null | undefined;
let failed = false;
const listeners = new Set<() => void>();
const tellListeners = () => listeners.forEach((listener) => listener());

function readTier(): Tier | null {
  if (failed) return "static";
  const { connection, deviceMemory } = navigator as Navigator & {
    connection?: { saveData?: boolean };
    deviceMemory?: number;
  };
  const cheapChecks = {
    reducedMotion: matchMedia(reducedMotion).matches,
    saveData: connection?.saveData === true,
  };
  if (cheapChecks.reducedMotion || cheapChecks.saveData) return "static";
  if (webgl === undefined) {
    webgl = null;
    void hasGoodWebgl().then((answer) => {
      webgl = answer;
      tellListeners();
    });
  }
  if (webgl === null) return null;
  return pickTier({
    ...cheapChecks,
    goodWebgl: webgl,
    memory: deviceMemory,
    cores: navigator.hardwareConcurrency,
    // The shorter side, so turning a phone sideways does not change its tier.
    width: Math.min(screen.width, screen.height),
  });
}

function subscribe(listener: () => void) {
  const query = matchMedia(reducedMotion);
  listeners.add(listener);
  query.addEventListener("change", listener);
  return () => {
    listeners.delete(listener);
    query.removeEventListener("change", listener);
  };
}

/** The 3D scene could not load or lost its context: stay on the static version for the rest of the visit. */
export function giveUpOn3d() {
  failed = true;
  tellListeners();
}

/** Null on the server and until WebGL has been checked, so the page always starts from the static version. */
export function useDeviceTier(): Tier | null {
  return useSyncExternalStore(subscribe, readTier, () => null);
}
