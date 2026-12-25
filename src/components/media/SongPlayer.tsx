"use client";

import type { Song } from "@/lib/schemas";
import { PlayerControls } from "./PlayerControls";
import { TrackList } from "./TrackList";
import { usePlayer } from "./usePlayer";

type SongPlayerProps = { songs: Song[]; soonLabel: string };

/** The full player on the music page. The controls appear once there is something to play. */
export function SongPlayer({ songs, soonLabel }: SongPlayerProps) {
  const player = usePlayer(songs);
  const anyReady = songs.some((song) => song.src);

  return (
    <div className="grid gap-8">
      {anyReady ? (
        <div className="flex flex-wrap items-center gap-4">
          <PlayerControls player={player} />
          <p className="type-subtitle" aria-live="polite">
            {player.song?.title}
          </p>
        </div>
      ) : (
        <p className="type-subtitle text-accent">{soonLabel}</p>
      )}
      <TrackList songs={songs} current={player.index} onSelect={(index) => player.dispatch({ type: "select", index })} />
    </div>
  );
}
