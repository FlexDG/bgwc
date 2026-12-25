import { Photo } from "@/components/media/Photo";
import type { Photo as PhotoData, Service, Site } from "@/lib/schemas";

type GateFrontProps = { wordmark: string; sub: string; services: Service[]; site: Site; photo: PhotoData | null };

/** The front gate. Without 3D it is a normal block built around the real photo. On the stage the timeline shows it. */
export function GateFront({ wordmark, sub, services, site, photo }: GateFrontProps) {
  const captions = [...services.map(({ id, time, name }) => ({ id, big: time, small: name })), { id: "place", big: site.address.area.split(", ")[0], small: site.address.city }];

  return (
    <div
      data-layer="b"
      className="relative grid h-svh max-h-[70rem] grid-rows-[auto_1fr_auto] overflow-clip pt-(--header) static-gate:mt-8 live:invisible live:absolute live:inset-x-0 live:top-0 live:max-h-none"
    >
      <div className="wrap relative z-content max-w-none pt-2">
        <p className="overflow-clip">
          <span data-caption className="block text-lead">
            {sub}
          </span>
        </p>
      </div>
      <div className="relative">
        <div data-frame="b" className="absolute inset-x-[2vw] top-[14%] bottom-[-18%] md:top-[2%] md:bottom-[2%] lg:inset-x-[14vw] static-gate:bottom-[2%]">
          {photo && <Photo photo={photo} fit="contain" sizes="(min-width: 1024px) 60vw, 96vw" className="live:hidden" />}
        </div>
      </div>
      <div className="relative z-content">
        <p className="sr-only">{wordmark}</p>
        <p data-wordmark aria-hidden="true" className="type-wordmark px-[2vw] text-center lg:text-wordmark-line">
          {wordmark.split(" ").map((word) => (
            <span key={word} className="inline-block overflow-clip px-[0.09em] pt-[0.06em] pb-[0.04em] max-lg:block">
              {[...word].map((letter, index) => (
                <span key={index} data-letter className="inline-block">
                  {letter}
                </span>
              ))}
            </span>
          ))}
        </p>
        <div className="relative pt-6 pb-5">
          <ul data-times className="wrap times relative grid max-w-none grid-cols-2 gap-x-6 gap-y-3 lg:grid-cols-4">
            {captions.map((caption) => (
              <li key={caption.id} className="overflow-clip">
                <span data-caption className="block">
                  <span className="type-subtitle block">{caption.big}</span>
                  <span className="text-fg-muted">{caption.small}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
