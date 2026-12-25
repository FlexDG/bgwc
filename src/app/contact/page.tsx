import type { Metadata } from "next";
import { PageIntro } from "@/components/layout/PageIntro";
import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { Heading } from "@/components/ui/Heading";
import { Section } from "@/components/ui/Section";
import { ServiceTimes } from "@/components/ui/ServiceTimes";
import { getCopy, getServices, getSite } from "@/lib/content";
import { directionsUrl } from "@/lib/links";
import { pageMetadata } from "@/lib/metadata";

export async function generateMetadata(): Promise<Metadata> {
  const copy = await getCopy();
  return pageMetadata({ title: "Contact", description: copy.contactIntro, path: "/contact" });
}

export default async function ContactPage() {
  const [site, services, copy] = await Promise.all([getSite(), getServices(), getCopy()]);
  const { address } = site;

  return (
    <>
      <PageIntro title={copy.contactTitle} lead={copy.contactIntro}>
        <div className="flex flex-wrap gap-3">
          <ButtonLink href={site.messenger}>{copy.message}</ButtonLink>
          <ButtonLink href={site.facebook} variant="secondary">
            {copy.follow}
          </ButtonLink>
        </div>
      </PageIntro>
      <Section theme="paper">
        <Container className="grid gap-12 md:grid-cols-2">
          <div className="grid content-start justify-items-start gap-4">
            <Heading level={2}>{copy.addressTitle}</Heading>
            <address className="text-lead leading-snug not-italic">
              {address.line1}
              <br />
              {address.line2}
              <br />
              {address.city}, {address.region} {address.postalCode}
            </address>
            <ButtonLink href={directionsUrl(site)} variant="text">
              {copy.directions}
            </ButtonLink>
          </div>
          <div className="grid content-start gap-4">
            <Heading level={2}>{copy.timesTitle}</Heading>
            <ServiceTimes services={services} className="max-w-sm text-lead" />
          </div>
          {(site.email || site.phone) && (
            <div className="grid content-start gap-4">
              <Heading level={2}>{copy.directTitle}</Heading>
              {site.email && <a className="link w-fit" href={`mailto:${site.email}`}>{site.email}</a>}
              {site.phone && <a className="link w-fit" href={`tel:${site.phone.replace(/[^+\d]/g, "")}`}>{site.phone}</a>}
            </div>
          )}
        </Container>
      </Section>
    </>
  );
}
