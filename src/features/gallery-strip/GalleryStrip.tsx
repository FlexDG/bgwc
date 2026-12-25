import { Photo } from "@/components/media/Photo";
import { Parallax } from "@/components/motion/Parallax";
import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { Section } from "@/components/ui/Section";
import { cn } from "@/lib/cn";
import { getCopy, getPhotoStrip } from "@/lib/content";
import type { Photo as PhotoData } from "@/lib/schemas";

// Tied to the screen width on large screens, so the rows always reach past both edges.
const heights = ["h-44 lg:h-[20vw]", "h-36 lg:h-[15.5vw]", "h-48 lg:h-[22vw]", "h-40 lg:h-[18vw]"];

function Row({ photos, align }: { photos: PhotoData[]; align: string }) {
  return (
    <ul className={cn("flex w-max gap-3 lg:gap-5", align)}>
      {photos.map((photo, index) => (
        <li
          key={photo.key}
          className={cn("relative overflow-hidden rounded-photo", heights[index % heights.length])}
          style={{ aspectRatio: `${photo.width} / ${photo.height}` }}
        >
          <Photo photo={photo} fit="cover" sizes="(min-width: 1024px) 34vw, 18rem" />
        </li>
      ))}
    </ul>
  );
}

/** Two rows that slide past each other as the page scrolls. They never move on their own. */
export async function GalleryStrip() {
  const [{ top, bottom }, copy] = await Promise.all([getPhotoStrip(), getCopy()]);

  return (
    <Section theme="paper" className="overflow-x-clip pt-0">
      <div className="grid gap-3 lg:gap-5">
        <Parallax from={{ x: 0 }} to={{ x: -18 }} className="w-max">
          <Row photos={top} align="items-end" />
        </Parallax>
        <Parallax from={{ x: -17 }} to={{ x: 0 }} className="w-max">
          <Row photos={bottom} align="items-start" />
        </Parallax>
      </div>
      <Container className="mt-10">
        <ButtonLink href="/gallery" variant="secondary">
          {copy.seeGallery}
        </ButtonLink>
      </Container>
    </Section>
  );
}
