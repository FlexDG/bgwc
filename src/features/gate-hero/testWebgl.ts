const softwareRenderer = /swiftshader|llvmpipe|softpipe|software|basic render/i;

/** Null when this canvas cannot give a WebGL2 context at all. False when only slow software rendering is available. */
export function testWebgl(canvas: HTMLCanvasElement | OffscreenCanvas): boolean | null {
  try {
    const context = canvas.getContext("webgl2", { failIfMajorPerformanceCaveat: true }) as WebGL2RenderingContext | null;
    if (!context) return null;
    // Some browsers render in software without reporting it as a caveat, so read the name as well.
    const info = context.getExtension("WEBGL_debug_renderer_info");
    const renderer = String(context.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : context.RENDERER));
    // Hand the test context back at once; browsers allow only a few.
    context.getExtension("WEBGL_lose_context")?.loseContext();
    return !softwareRenderer.test(renderer);
  } catch {
    return null;
  }
}
