import type { ReactNode } from "react";
import { Container } from "@/components/ui/Container";
import { Heading } from "@/components/ui/Heading";
import { Section } from "@/components/ui/Section";
import { Text } from "@/components/ui/Text";

type PageIntroProps = { title: string; lead?: string; children?: ReactNode };

/** The dark opening of every inner page. */
export function PageIntro({ title, lead, children }: PageIntroProps) {
  return (
    <Section theme="night" space="none" className="pt-[calc(var(--header)+clamp(3rem,8vw,7rem))] pb-[clamp(3rem,6vw,5rem)]">
      <Container className="grid gap-6">
        <Heading level={1} size="display" className="max-w-[16ch]">
          {title}
        </Heading>
        {lead && (
          <Text size="lead" muted className="max-w-[46ch]">
            {lead}
          </Text>
        )}
        {children}
      </Container>
    </Section>
  );
}
