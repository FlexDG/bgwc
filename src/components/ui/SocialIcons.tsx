import type { ComponentProps } from "react";

// lucide-react has no brand icons, so these two are drawn here.
export function FacebookIcon(props: ComponentProps<"svg">) {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M14 21v-7.5h2.6l.4-3.1h-3V8.5c0-.9.3-1.5 1.6-1.5H17V4.2C16.7 4.1 15.8 4 14.7 4 12.3 4 10.7 5.5 10.7 8.1v2.3H8v3.1h2.7V21z" />
    </svg>
  );
}

export function InstagramIcon(props: ComponentProps<"svg">) {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true" {...props}>
      <rect x="4" y="4" width="16" height="16" rx="4.5" />
      <circle cx="12" cy="12" r="3.5" />
      <circle cx="16.4" cy="7.6" r="0.6" fill="currentColor" />
    </svg>
  );
}
