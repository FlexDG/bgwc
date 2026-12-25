import { env } from "@/lib/env";
import { addressLine } from "@/lib/links";
import type { Service, Site } from "@/lib/schemas";

/**
 * Only values we really have. Opening hours need a closing time, which we do not know, so the services are
 * published as weekly events with a start time instead.
 */
export function churchJsonLd(site: Site, services: Service[]): string {
  const address = {
    "@type": "PostalAddress",
    streetAddress: `${site.address.line1}, ${site.address.line2}`,
    addressLocality: site.address.city,
    addressRegion: site.address.region,
    postalCode: site.address.postalCode,
    addressCountry: "PH",
  };
  const data = {
    "@context": "https://schema.org",
    "@type": "Church",
    name: site.name,
    alternateName: site.shortName,
    url: env.NEXT_PUBLIC_SITE_URL,
    image: `${env.NEXT_PUBLIC_SITE_URL}/brand/social.jpg`,
    address,
    sameAs: [site.facebook, site.instagram].filter(Boolean),
    ...(site.email && { email: site.email }),
    ...(site.phone && { telephone: site.phone }),
    event: services.map((service) => ({
      "@type": "Event",
      name: service.name,
      location: { "@type": "Place", name: site.name, address: addressLine(site.address) },
      eventSchedule: {
        "@type": "Schedule",
        byDay: "https://schema.org/Sunday",
        repeatFrequency: "P1W",
        startTime: `${service.start}:00`,
        scheduleTimezone: "Asia/Manila",
      },
    })),
  };
  // "<" is escaped so the text can never close the script tag it sits in.
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
