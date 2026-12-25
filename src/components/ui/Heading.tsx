import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

const sizes = {
  display: "type-display",
  title: "type-title",
  subtitle: "type-subtitle",
};

type HeadingProps = ComponentProps<"h2"> & { level: 1 | 2 | 3; size?: keyof typeof sizes };

/** Level is for structure, size is for looks. They are set separately on purpose. */
export function Heading({ level, size = "title", className, ...rest }: HeadingProps) {
  const Tag = `h${level}` as const;
  return <Tag className={cn(sizes[size], className)} {...rest} />;
}
