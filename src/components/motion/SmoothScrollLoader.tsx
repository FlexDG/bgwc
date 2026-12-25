"use client";

import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { useSyncExternalStore } from "react";

const SmoothScroll = dynamic(() => import("./SmoothScroll").then((module) => module.SmoothScroll), { ssr: false });

const subscribe = () => () => {};
const hasWheel = () => matchMedia("(hover: hover) and (pointer: fine)").matches;

/**
 * Keeps the scroll library out of the first load. Only a mouse wheel needs smoothing, so phones never download it,
 * except on the home page, where a swipe plays the gate sequence.
 */
export function SmoothScrollLoader() {
  const wheel = useSyncExternalStore(subscribe, hasWheel, () => false);
  const home = usePathname() === "/";
  return wheel || home ? <SmoothScroll /> : null;
}
