import type { Metadata } from "next";
import { PageIntro } from "@/components/layout/PageIntro";
import { Lightbox } from "@/components/media/Lightbox";
import { Container } from "@/components/ui/Container";
import { Section } from "@/components/ui/Section";
import { getCopy, getGallery } from "@/lib/content";
import { pageMetadata } from "@/lib/metadata";

export async function generateMetadata(): Promise<Metadata> {
  const copy = await getCopy();
  return pageMetadata({ title: "Gallery", description: copy.galleryIntro, path: "/gallery" });
}

export default async function GalleryPage() {
  const [groups, copy] = await Promise.all([getGallery(), getCopy()]);

  return (
    <>
      <PageIntro title={copy.galleryTitle} lead={copy.galleryIntro} />
      <Section theme="paper">
        <Container className="grid gap-16">
          <Lightbox groups={groups} />
        </Container>
      </Section>
    </>
  );
}
