import type { Metadata } from "next";
import { ErrorMessage } from "@/components/layout/ErrorMessage";
import { ButtonLink } from "@/components/ui/Button";
import { getCopy, getServices } from "@/lib/content";

export const metadata: Metadata = { title: "Page not found" };

export default async function NotFound() {
  const [copy, services] = await Promise.all([getCopy(), getServices()]);
  return (
    <ErrorMessage
      title={copy.notFoundTitle}
      text={copy.notFoundBody}
      timesTitle={copy.errorTimes}
      services={services}
    >
      <ButtonLink href="/">{copy.goHome}</ButtonLink>
      <ButtonLink href="/visit" variant="secondary">
        {copy.heroCta}
      </ButtonLink>
    </ErrorMessage>
  );
}
