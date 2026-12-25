import { Photo } from "@/components/media/Photo";
import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { Section } from "@/components/ui/Section";
import { Text } from "@/components/ui/Text";
import { getCopy, getStorySteps } from "@/lib/content";

/** A real sequence, so the years are the markers. On wide screens each year stays put while its text scrolls past. */
export async function Story() {
  const [steps, copy] = await Promise.all([getStorySteps(), getCopy()]);

  return (
    <Section theme="night" aria-labelledby="story-title">
      <Container>
        <h2 id="story-title" className="sr-only">
          Our story
        </h2>
        <ol className="grid gap-20 lg:gap-32">
          {steps.map((step) => (
            <li key={step.marker} className="grid gap-6 border-t border-line pt-6 lg:grid-cols-2 lg:gap-16">
              <p className="type-wordmark times self-start text-marker text-accent lg:sticky lg:top-[calc(var(--header)+2rem)]">
                {step.marker}
              </p>
              <div className="grid gap-6 lg:min-h-[45svh] lg:content-start">
                <h3 className="type-title">{step.title}</h3>
                <Text size="lead" muted>
                  {step.text}
                </Text>
                {step.photo && (
                  <div className="mt-4 overflow-hidden rounded-photo">
                    <Photo photo={step.photo} sizes="(min-width: 1024px) 45vw, 100vw" />
                  </div>
                )}
              </div>
            </li>
          ))}
        </ol>
        <ButtonLink href="/our-story" variant="secondary" className="mt-16">
          {copy.readStory}
        </ButtonLink>
      </Container>
    </Section>
  );
}
