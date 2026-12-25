import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

const sizes = {
  lead: "text-lead leading-snug",
  body: "text-body",
  small: "text-small",
};

type TextProps = ComponentProps<"p"> & { size?: keyof typeof sizes; muted?: boolean };

export function Text({ size = "body", muted = false, className, ...rest }: TextProps) {
  return <p className={cn("max-w-[65ch] text-pretty", sizes[size], muted && "text-fg-muted", className)} {...rest} />;
}
