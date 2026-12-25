"use client";

import { HEADER_ID } from "@/lib/header-theme";
import { canPin } from "./canPin";

/**
 * What must be right before the first paint: the section this stands in is pinned, and the header is clear over the
 * picture. Not after a reload, which may come back further down, where a clear header cannot be read. On the server it
 * is a script; in the browser it does nothing, because GateStage and HeaderTheme take over.
 */
export function FirstPaintScript() {
  const onServer = typeof window === "undefined";
  const code = onServer
    ? `if((${canPin.toString()})())document.currentScript.parentElement.dataset.gate="live";` +
      `if(!location.hash&&performance.getEntriesByType("navigation")[0]?.type==="navigate")document.getElementById("${HEADER_ID}").dataset.theme="sky"`
    : "";
  return <script type={onServer ? "text/javascript" : "text/plain"} suppressHydrationWarning dangerouslySetInnerHTML={{ __html: code }} />;
}
