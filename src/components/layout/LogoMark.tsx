import type { ComponentProps } from "react";
import { logo } from "@/lib/logo";

const SYMBOL_ID = "logo-mark";

/** The paths, once per page. Every LogoMark points at them. */
export function LogoSprite() {
  return (
    <svg width="0" height="0" className="absolute" aria-hidden="true">
      <symbol id={SYMBOL_ID} viewBox={logo.viewBox}>
        <path d={logo.gold} fill="var(--mark)" />
        <path d={logo.light} fill="currentColor" />
      </symbol>
    </svg>
  );
}

/** The light half of the mark takes the text color, so it stays visible on white. */
export function LogoMark(props: ComponentProps<"svg">) {
  return (
    <svg viewBox={logo.viewBox} aria-hidden="true" {...props}>
      <use href={`#${SYMBOL_ID}`} />
    </svg>
  );
}
