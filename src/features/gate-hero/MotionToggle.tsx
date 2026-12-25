"use client";

import { Pause, Play } from "lucide-react";

type MotionToggleProps = { paused: boolean; onChange: (paused: boolean) => void };

/** Whatever moves by itself needs an off switch. It stands under the header, clear of both text layers. */
export function MotionToggle({ paused, onChange }: MotionToggleProps) {
  const Icon = paused ? Play : Pause;
  return (
    <button
      type="button"
      onClick={() => onChange(!paused)}
      className="icon-button absolute top-(--header) right-[calc(var(--gutter)-0.75rem)] z-content hidden text-fg-muted hover:text-fg scene-ready:inline-grid"
    >
      <Icon size={16} aria-hidden="true" />
      <span className="sr-only">{paused ? "Play the background motion" : "Pause the background motion"}</span>
    </button>
  );
}
