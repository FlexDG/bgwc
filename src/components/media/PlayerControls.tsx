"use client";

import { Pause, Play, SkipBack, SkipForward } from "lucide-react";
import type { usePlayer } from "./usePlayer";

type PlayerControlsProps = { player: ReturnType<typeof usePlayer> };

export function PlayerControls({ player }: PlayerControlsProps) {
  const { audio, song, playing, ready, dispatch } = player;
  const playLabel = !ready ? "Play, coming soon" : playing ? "Pause" : "Play";

  return (
    <div className="flex items-center gap-1">
      <button type="button" className="icon-button" onClick={() => dispatch({ type: "previous" })}>
        <SkipBack size={20} aria-hidden="true" />
        <span className="sr-only">Previous song</span>
      </button>
      <button
        type="button"
        className="icon-button bg-button-bg text-button-fg hover:not-disabled:bg-button-bg disabled:bg-line disabled:text-fg-muted"
        disabled={!ready}
        onClick={() => dispatch({ type: playing ? "pause" : "play" })}
      >
        {playing ? <Pause size={20} aria-hidden="true" /> : <Play size={20} aria-hidden="true" />}
        <span className="sr-only">{playLabel}</span>
      </button>
      <button type="button" className="icon-button" onClick={() => dispatch({ type: "next" })}>
        <SkipForward size={20} aria-hidden="true" />
        <span className="sr-only">Next song</span>
      </button>
      {song?.src && (
        <audio
          ref={audio}
          src={song.src}
          preload="none"
          onEnded={() => dispatch({ type: "next" })}
          onPause={(event) => !event.currentTarget.ended && dispatch({ type: "pause" })}
          onError={() => dispatch({ type: "pause" })}
        />
      )}
    </div>
  );
}
