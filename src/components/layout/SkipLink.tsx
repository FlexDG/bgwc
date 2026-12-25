type SkipLinkProps = { href: string; children: string };

/** Hidden until it receives keyboard focus. */
export function SkipLink({ href, children }: SkipLinkProps) {
  return (
    <a
      href={href}
      className="button button-primary fixed top-3 left-3 z-skip -translate-y-24 focus-visible:translate-y-0"
    >
      {children}
    </a>
  );
}
