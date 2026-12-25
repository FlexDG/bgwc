"use client";

import { ErrorMessage } from "@/components/layout/ErrorMessage";
import { Button, ButtonLink } from "@/components/ui/Button";
import { errorPage } from "@/lib/content/error-pages";

export default function ErrorPage({ retry }: { error: unknown; retry: () => void }) {
  const { title, text, timesTitle, services } = errorPage;
  return (
    <ErrorMessage title={title} text={text} timesTitle={timesTitle} services={services}>
      <Button onClick={retry}>{errorPage.retry}</Button>
      <ButtonLink href="/" variant="secondary">
        {errorPage.home}
      </ButtonLink>
    </ErrorMessage>
  );
}
