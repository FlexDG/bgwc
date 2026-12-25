import { Container } from "@/components/ui/Container";
import { Section } from "@/components/ui/Section";
import { getCopy, getMinistries } from "@/lib/content";
import { MinistryCard } from "./MinistryCard";
import { PhotoFlight } from "./PhotoFlight";

/** Two wide cards, then three. `isolate` keeps the travelling photos under the opening gate. */
export async function MinistryCards() {
  const [copy, ministries] = await Promise.all([getCopy(), getMinistries()]);

  return (
    <Section theme="paper" space="none" className="isolate pb-[calc(var(--section)/2)]">
      <Container>
        <h2 className="sr-only">{copy.joinTitle}</h2>
        <PhotoFlight className="grid gap-4 md:grid-cols-6 lg:gap-6">
          {ministries.map((ministry, index) => (
            <MinistryCard key={ministry.id} ministry={ministry} learnMore={copy.learnMore} wide={index < 2} />
          ))}
        </PhotoFlight>
      </Container>
    </Section>
  );
}
