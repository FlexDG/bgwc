import type { Metadata } from "next";
import { PageIntro } from "@/components/layout/PageIntro";
import { Photo } from "@/components/media/Photo";
import { SongPlayer } from "@/components/media/SongPlayer";
import { Container } from "@/components/ui/Container";
import { Heading } from "@/components/ui/Heading";
import { Section } from "@/components/ui/Section";
import { getCopy, getPhoto, getSongs } from "@/lib/content";
import { pageMetadata } from "@/lib/metadata";

export async function generateMetadata(): Promise<Metadata> {
  const copy = await getCopy();
  return pageMetadata({ title: "Music", description: copy.musicIntro, path: "/music" });
}

export default async function MusicPage() {
  const [songs, copy, photo] = await Promise.all([getSongs(), getCopy(), getPhoto("band-singing")]);

  return (
    <>
      <PageIntro title={copy.soonTitle} lead={copy.musicIntro} />
      <Section theme="night" space="none" className="pb-(--section)">
        <Container className="grid items-start gap-12 lg:grid-cols-[1.5fr_1fr]">
          <div className="grid gap-6">
            <Heading level={2}>{copy.songsTitle}</Heading>
            <SongPlayer songs={songs} soonLabel={copy.heroMusic} />
          </div>
          {photo && (
            <div className="overflow-hidden rounded-photo max-lg:order-first">
              <Photo photo={photo} eager sizes="(min-width: 1024px) 38vw, 100vw" />
            </div>
          )}
        </Container>
      </Section>
    </>
  );
}
