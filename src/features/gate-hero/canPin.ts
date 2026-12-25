/**
 * The checks that cost nothing, so that the page can start as the pinned stage and nobody who scrolls at once is left
 * out. On a slow line the scripts would arrive too late, and the visitor would scroll through a picture that stands still.
 * Its source also runs as an inline script (FirstPaintScript), so it must not use anything from outside.
 */
export function canPin(): boolean {
  const { connection } = navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } };
  return (
    "WebGL2RenderingContext" in window &&
    !matchMedia("(prefers-reduced-motion: reduce)").matches &&
    !connection?.saveData &&
    !/2g|3g/.test(connection?.effectiveType ?? "")
  );
}
