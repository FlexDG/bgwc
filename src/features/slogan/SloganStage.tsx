"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState, type ReactNode } from "react";

const SloganEffect = dynamic(() => import("./SloganEffect").then((module) => module.SloganEffect), { ssr: false });

/**
 * Everything is in place and readable from the start. The movement is prepared when the visitor is four screens away:
 * placing thirty letters and words takes a slow phone a tenth of a second, which the opening of the page cannot spare.
 */
export function SloganStage({ className, children }: { className?: string; children: ReactNode }) {
  const stage = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);

  useEffect(() => {
    if (!stage.current) return;
    const observer = new IntersectionObserver(([entry]) => entry?.isIntersecting && setNear(true), { rootMargin: "400% 0px" });
    observer.observe(stage.current);
    return () => observer.disconnect();
  }, []);

  return (
    <>
      <div ref={stage} aria-hidden="true" className={className}>
        {children}
      </div>
      {near && <SloganEffect stage={stage} />}
    </>
  );
}
