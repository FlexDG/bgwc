import type { MetadataRoute } from "next";
import { getNav } from "@/lib/content";
import { env } from "@/lib/env";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const nav = await getNav();
  return ["", ...nav.map((item) => item.href)].map((path) => ({ url: `${env.NEXT_PUBLIC_SITE_URL}${path}` }));
}
