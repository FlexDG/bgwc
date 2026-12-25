import type { Song } from "@/lib/schemas";

export type PlayerState = { index: number; playing: boolean };
export type PlayerAction = { type: "next" } | { type: "previous" } | { type: "select"; index: number } | { type: "play" } | { type: "pause" };

export const initialPlayer: PlayerState = { index: 0, playing: false };

export function canPlay(songs: Song[], index: number): boolean {
  return Boolean(songs[index]?.src);
}

/** Moving to a song without a recording always stops playback, so the button never claims to play silence. */
export function playerReducer(songs: Song[]) {
  const moveTo = (state: PlayerState, index: number): PlayerState => ({
    index,
    playing: state.playing && canPlay(songs, index),
  });
  return (state: PlayerState, action: PlayerAction): PlayerState => {
    switch (action.type) {
      case "next":
        return moveTo(state, (state.index + 1) % songs.length);
      case "previous":
        return moveTo(state, (state.index - 1 + songs.length) % songs.length);
      case "select":
        return songs[action.index] ? moveTo({ ...state, playing: true }, action.index) : state;
      case "play":
        return { ...state, playing: canPlay(songs, state.index) };
      case "pause":
        return { ...state, playing: false };
    }
  };
}
