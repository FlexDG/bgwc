"use client";

import dynamic from "next/dynamic";
import { useRef, type CSSProperties, type ReactNode } from "react";
import type { Movement } from "./ParallaxEffect";

const ParallaxEffect = dynamic(() => import("./ParallaxEffect").then((module) => module.ParallaxEffect), { ssr: false });

type ParallaxProps = Movement & { className?: string; style?: CSSProperties; children: ReactNode };

/** Moves its content with the scroll. Still for reduced motion. The outer element never moves, so it can be measured. */
export function Parallax({ className, style, children, ...movement }: ParallaxProps) {
  const outer = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);

  return (
    <div ref={outer} className={className} style={style}>
      <div ref={inner} className="relative h-full">
        {children}
      </div>
      <ParallaxEffect outer={outer} inner={inner} {...movement} />
    </div>
  );
}
