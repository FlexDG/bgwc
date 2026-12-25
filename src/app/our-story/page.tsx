import type { Metadata } from "next";
import { PageIntro } from "@/components/layout/PageIntro";
import { Container } from "@/components/ui/Container";
import { Heading } from "@/components/ui/Heading";
import { PersonCard } from "@/components/ui/PersonCard";
import { Section } from "@/components/ui/Section";
import { Text } from "@/components/ui/Text";
import { VisionCard } from "@/components/ui/VisionCard";
import { getCopy, getPeople, getStory, getTimeline, getVisions } from "@/lib/content";
import { pageMetadata } from "@/lib/metadata";

export async function generateMetadata(): Promise<Metadata> {
  const copy = await getCopy();
  return pageMetadata({ title: "Our story", description: copy.storyIntro, path: "/our-story" });
}

export default async function OurStoryPage() {
  const [story, timeline, visions, people, copy] = await Promise.all([
    getStory(),
    getTimeline(),
    getVisions(),
    getPeople(),
    getCopy(),
  ]);
  const early = story.paragraphs.slice(0, story.whoWeAreFrom);
  const closing = story.paragraphs.slice(story.whoWeAreFrom);

  return (
    <>
      <PageIntro title={story.title} lead={copy.storyIntro} />

      <Section theme="paper">
        <Container className="grid gap-12 lg:grid-cols-[1fr_20rem] lg:gap-20">
          <div className="grid max-w-[65ch] content-start gap-6">
            {early.map((paragraph, index) => (
              <Text key={paragraph} size={index === 0 ? "lead" : "body"}>
                {paragraph}
              </Text>
            ))}
          </div>
          <div className="lg:sticky lg:top-[calc(var(--header)+2rem)] lg:self-start">
            <Heading level={2} size="subtitle">
              {copy.timelineTitle}
            </Heading>
            <ol className="mt-6 grid gap-6">
              {timeline.map((entry) => (
                <li key={entry.when} className="grid gap-1 border-t border-line pt-3">
                  <span className="font-medium text-accent">{entry.when}</span>
                  <span className="text-pretty">{entry.what}</span>
                </li>
              ))}
            </ol>
          </div>
        </Container>
      </Section>

      <Section theme="gold">
        <Container className="grid gap-10 lg:grid-cols-[1fr_2fr]">
          <Heading level={2} size="display">
            {copy.whoTitle}
          </Heading>
          <div className="grid gap-6">
            {closing.map((paragraph, index) => (
              <Text key={paragraph} size={index === 0 ? "lead" : "body"}>
                {paragraph}
              </Text>
            ))}
          </div>
        </Container>
      </Section>

      <Section theme="night">
        <Container className="grid gap-10">
          <Heading level={2} size="display" className="max-w-[16ch]">
            {copy.visionTitle}
          </Heading>
          <div className="grid gap-4 lg:grid-cols-2">
            {visions.toReversed().map((vision, age) => (
              <VisionCard key={vision.year} vision={vision} age={age} />
            ))}
          </div>
        </Container>
      </Section>

      <Section theme="paper">
        <Container className="grid gap-12 md:grid-cols-2">
          {people.map((person) => (
            <PersonCard key={person.id} person={person} level={2} />
          ))}
        </Container>
      </Section>
    </>
  );
}
