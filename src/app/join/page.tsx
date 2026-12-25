import type { Metadata } from "next";
import { PageIntro } from "@/components/layout/PageIntro";
import { Photo } from "@/components/media/Photo";
import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { Heading } from "@/components/ui/Heading";
import { Section } from "@/components/ui/Section";
import { Text } from "@/components/ui/Text";
import { getCopy, getMinistries, getSite } from "@/lib/content";
import { pageMetadata } from "@/lib/metadata";

export async function generateMetadata(): Promise<Metadata> {
  const copy = await getCopy();
  return pageMetadata({ title: "Join a ministry", description: copy.joinIntro, path: "/join" });
}

export default async function JoinPage() {
  const [ministries, site, copy] = await Promise.all([getMinistries(), getSite(), getCopy()]);

  return (
    <>
      <PageIntro title={copy.joinTitle} lead={copy.joinIntro} />
      <Section theme="paper">
        <Container className="grid gap-16 lg:gap-24">
          {ministries.map((ministry, index) => (
            <article key={ministry.id} id={ministry.id} className="grid items-center gap-8 lg:grid-cols-2 lg:gap-16 lg:even:[&>*:first-child]:order-last">
              {ministry.photo ? (
                <div className="relative aspect-[3/2] overflow-hidden rounded-photo">
                  <Photo photo={ministry.photo} fit="cover" eager={index === 0} sizes="(min-width: 1024px) 45vw, 100vw" />
                </div>
              ) : (
                <div className="aspect-[3/2] rounded-photo bg-panel" aria-hidden="true" />
              )}
              <div className="grid justify-items-start gap-5">
                <Heading level={2} size="display">
                  {ministry.name}
                </Heading>
                <Text size="lead">{ministry.description}</Text>
                <ButtonLink href={site.messenger} aria-describedby={`${ministry.id}-ask`}>
                  {copy.message}
                </ButtonLink>
                <span id={`${ministry.id}-ask`} className="sr-only">
                  About {ministry.name}
                </span>
              </div>
            </article>
          ))}
        </Container>
      </Section>
    </>
  );
}
