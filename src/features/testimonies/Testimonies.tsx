import { Container } from "@/components/ui/Container";
import { Section } from "@/components/ui/Section";
import { getTestimonies } from "@/lib/content";

/** Not on the page until src/content/testimonies.ts holds real words from real people. */
export async function Testimonies() {
  const testimonies = await getTestimonies();
  if (testimonies.length === 0) return null;

  return (
    <Section theme="paper">
      <Container className="grid gap-12 lg:grid-cols-2">
        <h2 className="sr-only">Testimonies</h2>
        {testimonies.map((testimony) => (
          <blockquote key={testimony.quote} className="grid content-start gap-4 border-t border-line pt-6">
            <p className="type-title">{testimony.quote}</p>
            <footer className="text-fg-muted">{testimony.name}</footer>
          </blockquote>
        ))}
      </Container>
    </Section>
  );
}
