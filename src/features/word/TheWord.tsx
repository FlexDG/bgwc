import { Photo } from "@/components/media/Photo";
import { Container } from "@/components/ui/Container";
import { Heading } from "@/components/ui/Heading";
import { PersonCard } from "@/components/ui/PersonCard";
import { Section } from "@/components/ui/Section";
import { getCopy, getPeople, getPhoto } from "@/lib/content";

/** The two people named in the church's story, in the story's own words. The photo is not captioned as either. */
export async function TheWord() {
  const [copy, people, photo] = await Promise.all([getCopy(), getPeople(), getPhoto("pastor-preaching")]);

  return (
    <Section theme="paper">
      <Container className="grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
        {photo && (
          <div className="overflow-hidden rounded-photo">
            <Photo photo={photo} sizes="(min-width: 1024px) 45vw, 100vw" />
          </div>
        )}
        <div className="grid gap-10">
          <Heading level={2} size="display">
            {copy.wordTitle}
          </Heading>
          {people.map((person) => (
            <PersonCard key={person.id} person={person} level={3} />
          ))}
        </div>
      </Container>
    </Section>
  );
}
