"use client";

import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { useRef, useState, type KeyboardEvent } from "react";
import { Photo } from "@/components/media/Photo";
import { Heading } from "@/components/ui/Heading";
import type { PhotoGroup } from "@/lib/schemas";

type LightboxProps = { groups: PhotoGroup[] };

/** Grouped photo grid. A photo opens in a native dialog, which handles focus and Escape by itself. */
export function Lightbox({ groups }: LightboxProps) {
  const photos = groups.flatMap((group) => group.photos);
  const dialog = useRef<HTMLDialogElement>(null);
  const [index, setIndex] = useState<number | null>(null);
  const current = index === null ? undefined : photos[index];

  const open = (key: string) => {
    setIndex(photos.findIndex((photo) => photo.key === key));
    dialog.current?.showModal();
  };
  const step = (by: number) => setIndex((now) => ((now ?? 0) + by + photos.length) % photos.length);
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === "ArrowRight") step(1);
    if (event.key === "ArrowLeft") step(-1);
  };

  return (
    <>
      {groups.map((group) => (
        <section key={group.name} className="grid gap-5">
          <Heading level={2}>{group.name}</Heading>
          <ul className="flex flex-wrap gap-3">
            {group.photos.map((photo) => (
              <li
                key={photo.key}
                className="min-w-0 max-w-full"
                style={{ flex: `${photo.width / photo.height} 1 ${(photo.width / photo.height) * 13}rem`, maxWidth: `${(photo.width / photo.height) * 24}rem` }}
              >
                <button
                  type="button"
                  onClick={() => open(photo.key)}
                  className="block w-full overflow-hidden rounded-photo"
                  aria-haspopup="dialog"
                  aria-label={`Open photo: ${photo.alt}`}
                >
                  <Photo photo={photo} decorative eager={photo === photos[0]} sizes="(min-width: 1024px) 34vw, (min-width: 640px) 50vw, 100vw" />
                </button>
              </li>
            ))}
          </ul>
        </section>
      ))}
      <dialog
        ref={dialog}
        data-theme="night"
        aria-label="Photo viewer"
        onKeyDown={onKeyDown}
        onClose={() => setIndex(null)}
        className="fixed inset-0 z-menu h-dvh w-full overscroll-contain"
      >
        {current && (
          <div className="grid h-full grid-rows-[auto_1fr_auto]">
            <div className="flex justify-end p-3">
              <button type="button" className="icon-button" onClick={() => dialog.current?.close()}>
                <X aria-hidden="true" />
                <span className="sr-only">Close photo</span>
              </button>
            </div>
            <div className="relative min-h-0">
              <Photo key={current.key} photo={current} fit="contain" sizes="100vw" />
            </div>
            <div className="flex items-center justify-between gap-4 p-3">
              <button type="button" className="icon-button" onClick={() => step(-1)}>
                <ChevronLeft aria-hidden="true" />
                <span className="sr-only">Previous photo</span>
              </button>
              <p className="text-center text-small text-fg-muted" aria-live="polite">
                {current.alt}
              </p>
              <button type="button" className="icon-button" onClick={() => step(1)}>
                <ChevronRight aria-hidden="true" />
                <span className="sr-only">Next photo</span>
              </button>
            </div>
          </div>
        )}
      </dialog>
    </>
  );
}
