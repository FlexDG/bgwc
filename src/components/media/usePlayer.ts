"use client";

import { useEffect, useReducer, useRef } from "react";
import { canPlay, initialPlayer, playerReducer } from "@/lib/player";
import type { Song } from "@/lib/schemas";

/** Keeps one <audio> element in step with the player state. Attach `audio` to that element. */
export function usePlayer(songs: Song[]) {
  const [state, dispatch] = useReducer(playerReducer(songs), initialPlayer);
  const audio = useRef<HTMLAudioElement>(null);
  const song = songs[state.index];
  const ready = canPlay(songs, state.index);

  useEffect(() => {
    const element = audio.current;
    if (!element) return;
    if (!state.playing) return element.pause();
    // The browser or a missing file can refuse. Show it as paused instead of pretending.
    element.play().catch(() => dispatch({ type: "pause" }));
  }, [state.playing, state.index]);

  return { audio, song, index: state.index, playing: state.playing, ready, dispatch };
}
