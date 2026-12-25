import type { Metadata } from "next";

type PageMetadata = { title?: string; description: string; path: string };

/** Title, description, canonical address and sharing card for one page. Without a title it gets the church's name. */
export function pageMetadata({ title, description, path }: PageMetadata): Metadata {
  return {
    // Left out rather than undefined: an undefined title would erase the default from the layout.
    ...(title && { title }),
    description,
    alternates: { canonical: path },
    openGraph: {
      ...(title && { title }),
      description,
      url: path,
      type: "website",
      locale: "en_PH",
      images: [{ url: "/brand/social.jpg", width: 1200, height: 630, alt: "Front of the church with its black gates and sign" }],
    },
    twitter: { card: "summary_large_image" },
  };
}
