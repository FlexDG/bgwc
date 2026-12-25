import Link from "next/link";
import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

type Variant = "primary" | "secondary" | "quiet" | "text";

const variants: Record<Variant, string> = {
  primary: "button button-primary",
  secondary: "button button-secondary",
  /** For a button that repeats on every card of a row. */
  quiet: "button button-quiet",
  text: "link inline-flex min-h-11 items-center",
};

type ButtonLinkProps = Omit<ComponentProps<"a">, "href"> & { href: string; variant?: Variant };

/** Looks like a button, goes somewhere. Outside links open in a new tab and say so. */
export function ButtonLink({ href, variant = "primary", className, children, ...rest }: ButtonLinkProps) {
  const classes = cn(variants[variant], className);
  if (href.startsWith("/") || href.startsWith("#")) {
    return (
      <Link href={href} className={classes} {...rest}>
        {children}
      </Link>
    );
  }
  return (
    <a href={href} className={classes} target="_blank" rel="noopener noreferrer" {...rest}>
      {children}
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}

type ButtonProps = ComponentProps<"button"> & { variant?: Variant };

export function Button({ variant = "primary", className, type = "button", ...rest }: ButtonProps) {
  return <button type={type} className={cn(variants[variant], className)} {...rest} />;
}
