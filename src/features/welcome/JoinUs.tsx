import Link from "next/link";
import { ButtonLink } from "@/components/ui/Button";
import { Heading } from "@/components/ui/Heading";
import { Section } from "@/components/ui/Section";
import { Text } from "@/components/ui/Text";
import { getCopy, getServices, getSite } from "@/lib/content";
import { addressLine, directionsUrl } from "@/lib/links";

/** When and where. It stays narrow on wide screens, because the photos come down on both sides of it. */
export async function JoinUs() {
  const [copy, services, site] = await Promise.all([getCopy(), getServices(), getSite()]);
  const [before, after] = copy.sundayTitle.split(copy.sundayAccent);

  return (
    <Section id="sundays" theme="paper">
      <div className="wrap grid justify-items-center gap-8 text-center lg:w-[42vw] lg:gap-10 lg:px-0">
        <Heading level={2} size="display">
          {before}
          <span className="block text-accent">{copy.sundayAccent}</span>
          {after}
        </Heading>
        <Text size="lead">{copy.visitIntro}</Text>
        <ul className="grid w-full gap-3 sm:grid-cols-3">
          {services.map(({ id, time, name }) => (
            <li key={id}>
              <Link href="/visit" data-theme="night" className="grid justify-items-center gap-0.5 rounded-card border border-line bg-panel px-3 py-4 hover:border-fg-muted focus-visible:outline-gold-ink">
                <span className="type-subtitle times whitespace-nowrap">{time}</span>
                <span className="text-small text-fg-muted">{name}</span>
              </Link>
            </li>
          ))}
        </ul>
        <div className="grid justify-items-center gap-5">
          <address className="max-w-[38ch] text-balance not-italic">{addressLine(site.address)}</address>
          <ButtonLink href={directionsUrl(site)}>{copy.directions}</ButtonLink>
        </div>
      </div>
    </Section>
  );
}
