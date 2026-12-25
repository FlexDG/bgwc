import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { Heading } from "@/components/ui/Heading";
import { Section } from "@/components/ui/Section";
import { ServiceTimes } from "@/components/ui/ServiceTimes";
import { getCopy, getServices, getSite } from "@/lib/content";
import { directionsUrl } from "@/lib/links";

export async function VisitUs() {
  const [copy, services, site] = await Promise.all([getCopy(), getServices(), getSite()]);
  const { address } = site;

  return (
    <Section theme="night">
      <Container className="grid gap-12 lg:grid-cols-2 lg:gap-20">
        <Heading level={2} size="display">
          {copy.visitTitle}
        </Heading>
        <div className="grid gap-10">
          <address className="text-lead leading-snug not-italic">
            {address.line1}
            <br />
            {address.line2}
            <br />
            {address.city}, {address.region} {address.postalCode}
          </address>
          <ServiceTimes services={services} className="max-w-md border-t border-line pt-5 text-lead" />
          <div className="flex flex-wrap gap-3">
            <ButtonLink href={directionsUrl(site)}>{copy.directions}</ButtonLink>
            <ButtonLink href={site.facebook} variant="secondary">
              {copy.follow}
            </ButtonLink>
          </div>
        </div>
      </Container>
    </Section>
  );
}
