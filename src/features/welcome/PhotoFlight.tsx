"use client";

import dynamic from "next/dynamic";
import { useRef, type ReactNode } from "react";

const PhotoFlightEffect = dynamic(() => import("./PhotoFlightEffect").then((module) => module.PhotoFlightEffect), { ssr: false });

/** The list of cards. The movement loads after the page: until then, and without it, every photo is in its card. */
export function PhotoFlight({ className, children }: { className?: string; children: ReactNode }) {
  const list = useRef<HTMLUListElement>(null);
  return (
    <>
      <ul ref={list} className={className}>
        {children}
      </ul>
      <PhotoFlightEffect cards={list} />
    </>
  );
}
