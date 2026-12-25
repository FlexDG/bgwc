"use client";

import { Menu, X } from "lucide-react";
import Link from "next/link";
import { useRef } from "react";
import { ButtonLink } from "@/components/ui/Button";
import { ServiceTimes } from "@/components/ui/ServiceTimes";
import type { NavItem, Service } from "@/lib/schemas";

type MobileMenuProps = { nav: NavItem[]; services: Service[]; cta: string };

/** A native modal dialog: the browser traps focus, closes on Escape and gives focus back to the button. */
export function MobileMenu({ nav, services, cta }: MobileMenuProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const close = () => dialog.current?.close();

  return (
    <div className="lg:hidden">
      <button type="button" className="icon-button -mr-2" aria-haspopup="dialog" onClick={() => dialog.current?.showModal()}>
        <Menu aria-hidden="true" />
        <span className="sr-only">Open menu</span>
      </button>
      <dialog
        ref={dialog}
        data-theme="night"
        aria-label="Menu"
        className="fixed inset-0 z-menu h-dvh w-full overflow-y-auto overscroll-contain"
      >
        <div className="wrap flex min-h-full flex-col gap-8 pb-8">
          <div className="flex h-(--header) shrink-0 items-center justify-end">
            <button type="button" className="icon-button -mr-2" onClick={close}>
              <X aria-hidden="true" />
              <span className="sr-only">Close menu</span>
            </button>
          </div>
          <nav aria-label="Menu">
            <ul className="grid gap-1">
              {nav.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} onClick={close} className="type-title block py-2">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <div className="mt-auto grid gap-6 border-t border-line pt-6">
            <ServiceTimes services={services} />
            <ButtonLink href="/visit" onClick={close}>
              {cta}
            </ButtonLink>
          </div>
        </div>
      </dialog>
    </div>
  );
}
