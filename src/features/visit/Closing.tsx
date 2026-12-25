import { LogoMark } from "@/components/layout/LogoMark";
import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { Heading } from "@/components/ui/Heading";
import { Section } from "@/components/ui/Section";
import { getCopy } from "@/lib/content";

export async function Closing() {
  const copy = await getCopy();

  return (
    <Section theme="paper">
      <Container className="grid justify-items-center gap-8 text-center">
        <LogoMark className="size-24 lg:size-32" />
        <Heading level={2} size="display" className="max-w-[14ch]">
          {copy.closingTitle}
        </Heading>
        <ButtonLink href="/visit">{copy.heroCta}</ButtonLink>
      </Container>
    </Section>
  );
}
