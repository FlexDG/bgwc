import { cn } from "@/lib/cn";
import type { Song } from "@/lib/schemas";

type TrackListProps = {
  songs: Song[];
  /** Give both to make songs that have a recording selectable. */
  current?: number;
  onSelect?: (index: number) => void;
  className?: string;
};

export function TrackList({ songs, current, onSelect, className }: TrackListProps) {
  return (
    <ol className={cn("gap-x-12 sm:columns-2", className)}>
      {songs.map((song, index) => (
        <li key={song.title} className="break-inside-avoid border-b border-line">
          {onSelect && song.src ? (
            <button
              type="button"
              aria-current={index === current ? "true" : undefined}
              onClick={() => onSelect(index)}
              className="min-h-12 w-full py-2 text-left aria-current:text-accent"
            >
              {song.title}
            </button>
          ) : (
            <span className="flex min-h-12 items-center py-2">{song.title}</span>
          )}
        </li>
      ))}
    </ol>
  );
}
