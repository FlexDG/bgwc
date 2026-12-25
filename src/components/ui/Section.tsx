import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

export type Theme = "night" | "paper" | "gold";

const spacing = {
  normal: "py-(--section)",
  tight: "py-[calc(var(--section)/2)]",
  none: "",
};

type SectionProps = ComponentProps<"section"> & { theme: Theme; space?: keyof typeof spacing };

/** Sets the theme for everything inside it. The header follows the theme of the section under it. */
export function Section({ theme, space = "normal", className, ...rest }: SectionProps) {
  return <section data-theme={theme} className={cn("relative", spacing[space], className)} {...rest} />;
}
