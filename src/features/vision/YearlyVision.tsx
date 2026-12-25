import { Container } from "@/components/ui/Container";
import { Heading } from "@/components/ui/Heading";
import { Section } from "@/components/ui/Section";
import { VisionCard } from "@/components/ui/VisionCard";
import { getCopy, getVisions } from "@/lib/content";

/** Cards that stack as you scroll, oldest first, so the current year ends up on top. Plain CSS, no script. */
export async function YearlyVision() {
  const [copy, visions] = await Promise.all([getCopy(), getVisions()]);

  return (
    <Section theme="night">
      <Container className="grid gap-12">
        <Heading level={2} size="display" className="max-w-[16ch]">
          {copy.visionTitle}
        </Heading>
        <ol className="grid gap-[10svh]">
          {visions.map((vision, index) => (
            <li
              key={vision.year}
              className="sticky"
              style={{ top: `calc(var(--header) + 1rem + ${index * 0.75}rem)` }}
            >
              <VisionCard vision={vision} age={visions.length - 1 - index} className="min-h-[min(30rem,70svh)]" />
            </li>
          ))}
        </ol>
      </Container>
    </Section>
  );
}
