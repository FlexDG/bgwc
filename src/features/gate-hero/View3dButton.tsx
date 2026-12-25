"use client";

import { Button } from "@/components/ui/Button";
import { askFor3d, useOffer3d } from "./useDeviceTier";

/** Only there when a setting, a slow renderer or a failure has turned the 3D off on a device that could show it. */
export function View3dButton({ label }: { label: string }) {
  if (!useOffer3d()) return null;
  const start = () => {
    // The stage is only pinned for somebody at the top of the page.
    window.scrollTo({ top: 0, behavior: "instant" });
    askFor3d();
  };
  return (
    <Button variant="secondary" onClick={start}>
      {label}
    </Button>
  );
}
