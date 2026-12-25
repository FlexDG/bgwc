export const HEADER_ID = "site-header";

/** Changes the header without a React render, because it can happen in the middle of a scroll. */
export function setHeaderTheme(theme: string) {
  const header = document.getElementById(HEADER_ID);
  if (header && header.dataset.theme !== theme) header.dataset.theme = theme;
}

/** For a section that changes color while it is scrolled. Touches the header only if the section is under its middle. */
export function setSectionHeaderTheme(section: HTMLElement, theme: string) {
  section.dataset.headerTheme = theme;
  const { top, bottom } = section.getBoundingClientRect();
  if (top <= 32 && bottom > 32) setHeaderTheme(theme);
}
