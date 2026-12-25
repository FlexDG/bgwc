import { ParallaxImage } from "@/components/media/ParallaxImage";
import { TrackList } from "@/components/media/TrackList";
import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { Heading } from "@/components/ui/Heading";
import { Section } from "@/components/ui/Section";
import { getCopy, getPhoto, getSongs } from "@/lib/content";

export async function ComingSoon() {
  const [copy, songs, photo] = await Promise.all([getCopy(), getSongs(), getPhoto("band-singing")]);
  const anyReady = songs.some((song) => song.src);

  return (
    <Section id="coming-soon" theme="night">
      {photo && <ParallaxImage photo={photo} />}
      <Container className="relative grid gap-12">
        <Heading level={2} size="display" className="max-w-[12ch]">
          {copy.soonTitle}
        </Heading>
        <TrackList songs={songs} className="type-subtitle lg:max-w-[52rem]" />
        <ButtonLink href="/music" variant="secondary" className="justify-self-start">
          {anyReady ? copy.hearSongs : copy.seeSongs}
        </ButtonLink>
      </Container>
    </Section>
  );
}
