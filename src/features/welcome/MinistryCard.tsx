import { Photo } from "@/components/media/Photo";
import { ButtonLink } from "@/components/ui/Button";
import { cn } from "@/lib/cn";
import type { Ministry } from "@/lib/schemas";

type MinistryCardProps = { ministry: Ministry; learnMore: string; wide: boolean };

/** The photo may leave the card (PhotoFlight). Its empty frame stays and keeps the place. */
export function MinistryCard({ ministry: { id, name, description, photo }, learnMore, wide }: MinistryCardProps) {
  return (
    <li data-theme="night" className={cn("flex flex-col rounded-photo border border-line bg-panel p-3 lg:p-5", wide ? "md:col-span-3" : "md:col-span-2")}>
      <div className={cn("aspect-[3/2]", wide ? "lg:aspect-[516/300]" : "lg:aspect-[318/300]")}>
        <div data-photo className="relative z-content h-full overflow-hidden rounded-photo bg-panel">
          {photo && <Photo photo={photo} fit="cover" sizes={wide ? "(min-width: 768px) 46vw, 94vw" : "(min-width: 768px) 30vw, 94vw"} />}
        </div>
      </div>
      <div className="flex grow flex-col items-start gap-3 px-2 pt-5 pb-3 lg:px-3 lg:pt-6">
        <h3 className="type-subtitle">{name}</h3>
        <p className="text-pretty text-fg-muted">{description}</p>
        <ButtonLink href={`/join#${id}`} variant="quiet" className="mt-auto">
          {learnMore}
          <span className="sr-only"> about {name}</span>
        </ButtonLink>
      </div>
    </li>
  );
}
