import type { ReactNode } from "react";
import { Container } from "@/components/ui/Container";
import { Heading } from "@/components/ui/Heading";
import { Section } from "@/components/ui/Section";
import { ServiceTimes } from "@/components/ui/ServiceTimes";
import { Text } from "@/components/ui/Text";
import type { Service } from "@/lib/schemas";

type ErrorMessageProps = { title: string; text: string; timesTitle: string; services: Service[]; children: ReactNode };

/** Even when a page fails, the visitor still learns when to come. */
export function ErrorMessage({ title, text, timesTitle, services, children }: ErrorMessageProps) {
  return (
    <Section theme="night" space="none" className="flex min-h-svh items-center py-[calc(var(--header)+2rem)]">
      <Container className="grid gap-10 lg:grid-cols-[1.5fr_1fr] lg:items-end">
        <div className="grid justify-items-start gap-6">
          <Heading level={1} size="display" className="max-w-[14ch]">
            {title}
          </Heading>
          <Text size="lead" muted>
            {text}
          </Text>
          <div className="flex flex-wrap gap-3">{children}</div>
        </div>
        <div className="grid gap-3">
          <Heading level={2} size="subtitle">
            {timesTitle}
          </Heading>
          <ServiceTimes services={services} />
        </div>
      </Container>
    </Section>
  );
}
