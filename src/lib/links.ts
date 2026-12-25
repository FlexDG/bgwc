import type { Site } from "@/lib/schemas";

export function addressLine({ line1, line2, city, region, postalCode }: Site["address"]): string {
  return `${line1}, ${line2}, ${city}, ${region} ${postalCode}`;
}

/** Opens Google Maps on a search for the written address. No coordinates were provided. */
export function directionsUrl(site: Site): string {
  const query = encodeURIComponent(`${site.name}, ${addressLine(site.address)}`);
  return `https://www.google.com/maps/search/?api=1&query=${query}`;
}
