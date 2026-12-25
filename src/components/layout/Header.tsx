import Link from "next/link";
import { ButtonLink } from "@/components/ui/Button";
import { HEADER_ID } from "@/lib/header-theme";
import type { NavItem, Service, Site } from "@/lib/schemas";
import { HeaderTheme } from "./HeaderTheme";
import { LogoMark } from "./LogoMark";
import { MobileMenu } from "./MobileMenu";

type HeaderProps = { site: Site; nav: NavItem[]; services: Service[]; cta: string };

export function Header({ site, nav, services, cta }: HeaderProps) {
  return (
    // The theme may already have been set before React arrives.
    <header id={HEADER_ID} data-theme="night" suppressHydrationWarning className="fixed inset-x-0 top-0 z-header h-(--header)">
      <div className="wrap flex h-full max-w-none items-center justify-between gap-6">
        <Link href="/" className="flex min-h-11 items-center gap-3" aria-label={`${site.name}, home`}>
          <LogoMark className="size-9" />
          <span className="type-subtitle text-body max-sm:hidden">Beautiful Gate</span>
        </Link>
        <nav aria-label="Main" className="max-lg:hidden">
          <ul className="flex items-center gap-1">
            {nav.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="inline-flex min-h-11 items-center px-3 hover:underline underline-offset-8">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <ButtonLink href="/visit" className="max-lg:hidden">
          {cta}
        </ButtonLink>
        <MobileMenu nav={nav} services={services} cta={cta} />
      </div>
      <HeaderTheme />
    </header>
  );
}
