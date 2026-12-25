"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { setHeaderTheme } from "@/lib/header-theme";

const themeOf = (element: HTMLElement | null) => element?.dataset.headerTheme ?? element?.dataset.theme ?? "night";

/**
 * Matches the header to the section passing under it. A `data-header-top` strip inside a section gives the header another
 * theme until the visitor scrolls: over a picture it can be clear only as long as no text passes below it.
 */
export function HeaderTheme() {
  const pathname = usePathname();

  useEffect(() => {
    const sections = document.querySelectorAll<HTMLElement>("section[data-theme], footer[data-theme], [data-header-top]");
    const observer = new IntersectionObserver(
      (entries) => {
        for (const { isIntersecting, target } of entries) {
          if (!(target instanceof HTMLElement)) continue;
          if (isIntersecting) setHeaderTheme(themeOf(target));
          else if ("headerTop" in target.dataset) setHeaderTheme(themeOf(target.closest("section")));
        }
      },
      // A one-pixel line through the middle of the header.
      { rootMargin: "-32px 0px -100% 0px", threshold: 0 },
    );
    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, [pathname]);

  return null;
}
