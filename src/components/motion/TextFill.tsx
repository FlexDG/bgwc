"use client";

import dynamic from "next/dynamic";
import { useRef } from "react";
import { cn } from "@/lib/cn";

const TextFillEffect = dynamic(() => import("./TextFillEffect").then((module) => module.TextFillEffect), { ssr: false });

type TextFillProps = { children: string; className?: string };

/** Fills in letter by letter as the text is scrolled past. Screen readers get the sentence in one piece. */
export function TextFill({ children, className }: TextFillProps) {
  const text = useRef<HTMLParagraphElement>(null);

  return (
    <>
      <p className="sr-only">{children}</p>
      <p ref={text} aria-hidden="true" className={cn("text-night", className)}>
        {children}
      </p>
      <TextFillEffect text={text} />
    </>
  );
}
