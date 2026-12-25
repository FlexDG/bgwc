"use client";

import { ErrorMessage } from "@/components/layout/ErrorMessage";
import { Button } from "@/components/ui/Button";
import { errorPage } from "@/lib/content/error-pages";
import "@/styles/globals.css";

/** Replaces the whole document when the layout itself fails, so it brings its own html, styles and title. */
export default function GlobalError({ retry }: { error: unknown; retry: () => void }) {
  const { title, text, timesTitle, services } = errorPage;
  return (
    <html lang="en">
      <body>
        <title>{title}</title>
        <main>
          <ErrorMessage title={title} text={text} timesTitle={timesTitle} services={services}>
            <Button onClick={retry}>{errorPage.retry}</Button>
          </ErrorMessage>
        </main>
      </body>
    </html>
  );
}
