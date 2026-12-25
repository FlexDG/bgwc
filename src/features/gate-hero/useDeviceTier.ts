"use client";

import { useSyncExternalStore } from "react";
import { checkWebgl } from "./checkWebgl";
import type { Webgl } from "./testWebgl";

export type Tier = "static" | "lite" | "full";

export type Device = {
  reducedMotion: boolean;
  saveData: boolean;
  webgl: Webgl;
  /** The visitor pressed "View in 3D", which counts more than a setting or a slow renderer. */
  asked?: boolean;
  memory?: number;
  cores?: number;
  width: number;
};

export function pickTier(device: Device): Tier {
  if (device.webgl === "none") return "static";
  if (!device.asked && (device.reducedMotion || device.saveData || device.webgl === "slow")) return "static";
  const small = (device.memory ?? 8) <= 4 || (device.cores ?? 8) <= 4 || device.width < 768;
  return small || device.webgl === "slow" ? "lite" : "full";
}

const reducedMotion = "(prefers-reduced-motion: reduce)";

/** Undefined until somebody asked, null while the answer is on its way. */
let webgl: Webgl | null | undefined;
let failed = false;
let asked = false;
const listeners = new Set<() => void>();
const tellListeners = () => listeners.forEach((listener) => listener());

function readTier(): Tier | null {
  if (failed) return "static";
  if (webgl === undefined) {
    webgl = null;
    void checkWebgl().then((answer) => {
      webgl = answer;
      tellListeners();
    });
  }
  const { connection, deviceMemory } = navigator as Navigator & {
    connection?: { saveData?: boolean };
    deviceMemory?: number;
  };
  const settings = { reducedMotion: matchMedia(reducedMotion).matches, saveData: connection?.saveData === true, asked };
  if (webgl === null) return !asked && (settings.reducedMotion || settings.saveData) ? "static" : null;
  return pickTier({
    ...settings,
    webgl,
    memory: deviceMemory,
    cores: navigator.hardwareConcurrency,
    // The shorter side, so turning a phone sideways does not change its tier.
    width: Math.min(screen.width, screen.height),
  });
}

/** True when the 3D is off although this device could draw it. */
const readOffer = () => readTier() === "static" && (webgl === "good" || webgl === "slow");

function subscribe(listener: () => void) {
  const query = matchMedia(reducedMotion);
  listeners.add(listener);
  query.addEventListener("change", listener);
  return () => {
    listeners.delete(listener);
    query.removeEventListener("change", listener);
  };
}

/** The 3D scene could not load or lost its context: back to the static version, unless the visitor asks again. */
export function giveUpOn3d() {
  failed = true;
  tellListeners();
}

export function askFor3d() {
  failed = false;
  asked = true;
  tellListeners();
}

/** Static on the server. Null while WebGL is being checked: the stage may already be there, the scene not yet. */
export function useDeviceTier(): Tier | null {
  return useSyncExternalStore(subscribe, readTier, () => "static");
}

export function useOffer3d(): boolean {
  return useSyncExternalStore(subscribe, readOffer, () => false);
}
