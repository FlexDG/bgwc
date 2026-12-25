import Link from "next/link";
import { FacebookIcon, InstagramIcon } from "@/components/ui/SocialIcons";
import { ServiceTimes } from "@/components/ui/ServiceTimes";
import type { NavItem, Service, Site } from "@/lib/schemas";
import { LogoMark } from "./LogoMark";

type FooterProps = { site: Site; nav: NavItem[]; services: Service[] };

export function Footer({ site, nav, services }: FooterProps) {
  const { address } = site;
  return (
    <footer data-theme="night" className="border-t border-line">
      <div className="wrap grid gap-12 py-16 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr]">
        <div className="grid content-start gap-5">
          <LogoMark className="size-14" />
          <p className="type-subtitle max-w-[22ch]">{site.slogan}</p>
        </div>
        <nav aria-label="Footer">
          <ul className="grid grid-cols-2 gap-x-6">
            {nav.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="inline-flex min-h-11 items-center hover:underline underline-offset-4">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="grid content-start gap-6">
          <ServiceTimes services={services} />
          <address className="not-italic text-fg-muted">
            {address.line1}
            <br />
            {address.line2}, {address.city}
            <br />
            {address.region} {address.postalCode}
          </address>
          <ul className="flex flex-wrap gap-x-6">
            <li>
              <a href={site.facebook} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-2">
                <FacebookIcon /> Facebook<span className="sr-only"> (opens in a new tab)</span>
              </a>
            </li>
            {site.instagram && (
              <li>
                <a href={site.instagram} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-2">
                  <InstagramIcon /> Instagram<span className="sr-only"> (opens in a new tab)</span>
                </a>
              </li>
            )}
            {site.email && <li><a href={`mailto:${site.email}`} className="inline-flex min-h-11 items-center">{site.email}</a></li>}
            {site.phone && <li><a href={`tel:${site.phone.replace(/[^+\d]/g, "")}`} className="inline-flex min-h-11 items-center">{site.phone}</a></li>}
          </ul>
        </div>
      </div>
    </footer>
  );
}
