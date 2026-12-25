import { MiniPlayer } from "@/components/media/MiniPlayer";
import { Photo } from "@/components/media/Photo";
import { Card } from "@/components/ui/Card";
import { ServiceTimes } from "@/components/ui/ServiceTimes";
import type { Photo as PhotoData, Service, Song } from "@/lib/schemas";

type HeroCardsProps = { sundayTitle: string; services: Service[]; songs: Song[]; songsLabel: string; soonTitle: string; band: PhotoData | null };

/** Service times come first: on a phone they are the card in view. */
export function HeroCards({ sundayTitle, services, songs, songsLabel, soonTitle, band }: HeroCardsProps) {
  return (
    <ul className="scroll-row gap-3 max-lg:-mx-(--gutter) max-lg:scroll-px-(--gutter) max-lg:px-(--gutter) lg:grid lg:grid-cols-[1fr_1fr_0.9fr]">
      <li data-card className="w-[min(78vw,20rem)] lg:w-auto">
        <Card className="grid h-full content-center gap-2 py-4">
          <h2 className="type-subtitle">{sundayTitle}</h2>
          <ServiceTimes services={services} />
        </Card>
      </li>
      <li data-card className="w-[min(70vw,18rem)] lg:w-auto">
        <Card className="h-full py-4">
          <MiniPlayer songs={songs} soonLabel={songsLabel} />
        </Card>
      </li>
      <li data-card className="w-[min(60vw,16rem)] lg:w-auto">
        <a href="#coming-soon" className="relative flex h-full min-h-32 items-end overflow-hidden rounded-card bg-panel p-5">
          {band && <Photo photo={band} fit="cover" decorative sizes="(min-width: 1024px) 20vw, 60vw" className="opacity-40" />}
          <span className="relative font-medium text-balance">{soonTitle}</span>
        </a>
      </li>
    </ul>
  );
}
