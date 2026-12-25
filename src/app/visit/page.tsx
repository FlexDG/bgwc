import type { Metadata } from "next";
import { PageIntro } from "@/components/layout/PageIntro";
import { Photo } from "@/components/media/Photo";
import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { Heading } from "@/components/ui/Heading";
import { Section } from "@/components/ui/Section";
import { getCopy, getPhoto, getServices, getSite } from "@/lib/content";
import { directionsUrl } from "@/lib/links";
import { pageMetadata } from "@/lib/metadata";

export async function generateMetadata(): Promise<Metadata> {
  const copy = await getCopy();
  return pageMetadata({ title: "Plan your Sunday", description: copy.visitIntro, path: "/visit" });
}

// The "New here?" section (parking, children, what to wear) waits for the client's answers. See docs/brief.md.
export default async function VisitPage() {
  const [site, services, copy, exterior, interior] = await Promise.all([
    getSite(),
    getServices(),
    getCopy(),
    getPhoto("church-exterior"),
    getPhoto("church-interior"),
  ]);
  const { address } = site;

  return (
    <>
      <PageIntro title={copy.heroCta} lead={copy.visitIntro} />

      <Section theme="gold" space="tight">
        <Container>
          <h2 className="sr-only">Sunday service times</h2>
          <dl className="grid gap-8 sm:grid-cols-3">
            {services.map((service) => (
              <div key={service.id} className="flex flex-col-reverse gap-1">
                <dt className="type-subtitle">{service.name}</dt>
                <dd className="type-display times whitespace-nowrap max-sm:text-6xl sm:text-times">{service.time}</dd>
              </div>
            ))}
          </dl>
        </Container>
      </Section>

      <Section theme="paper">
        <Container className="grid items-center gap-12 lg:grid-cols-[1fr_1.3fr]">
          <div className="grid justify-items-start gap-6">
            <Heading level={2} size="display">
              {copy.visitTitle}
            </Heading>
            <address className="text-lead leading-snug not-italic">
              {address.line1}
              <br />
              {address.line2}
              <br />
              {address.city}, {address.region} {address.postalCode}
            </address>
            <div className="flex flex-wrap gap-3">
              <ButtonLink href={directionsUrl(site)}>{copy.directions}</ButtonLink>
              <ButtonLink href={site.messenger} variant="secondary">
                {copy.message}
              </ButtonLink>
            </div>
          </div>
          {exterior && (
            <figure>
              <div className="overflow-hidden rounded-photo">
                <Photo photo={exterior} sizes="(min-width: 1024px) 55vw, 100vw" />
              </div>
              <figcaption className="pt-3 text-small text-fg-muted">{copy.photoHint}</figcaption>
            </figure>
          )}
        </Container>
      </Section>

      {interior && (
        <div className="relative aspect-[3/2] max-h-[80svh] w-full bg-night lg:aspect-[21/9]">
          <Photo photo={interior} fit="cover" sizes="100vw" />
        </div>
      )}
    </>
  );
}
