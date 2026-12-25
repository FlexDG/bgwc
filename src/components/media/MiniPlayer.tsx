"use client";

import { ButtonLink } from "@/components/ui/Button";
import type { Song } from "@/lib/schemas";
import { PlayerControls } from "./PlayerControls";
import { usePlayer } from "./usePlayer";

type MiniPlayerProps = { songs: Song[]; soonLabel: string };

/** One song at a time. Until a song has a recording, play stays off and the label says why. */
export function MiniPlayer({ songs, soonLabel }: MiniPlayerProps) {
  const player = usePlayer(songs);

  return (
    <div className="grid gap-1">
      <p className="text-small text-fg-muted">{player.ready ? "Original songs" : soonLabel}</p>
      <p className="truncate font-medium" aria-live="polite">
        {player.song?.title}
      </p>
      <div className="-ml-2 flex items-center justify-between gap-2">
        <PlayerControls player={player} />
        <ButtonLink href="/music" variant="text" className="text-small whitespace-nowrap">
          Show all {songs.length}
        </ButtonLink>
      </div>
    </div>
  );
}
