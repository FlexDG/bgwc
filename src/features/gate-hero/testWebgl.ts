/** "slow" is software rendering: it works, but only somebody who asks for it should get it. */
export type Webgl = "good" | "slow" | "none";

const softwareRenderer = /swiftshader|llvmpipe|softpipe|software|basic render/i;

export function testWebgl(canvas: HTMLCanvasElement | OffscreenCanvas): Webgl {
  try {
    const open = (options?: WebGLContextAttributes) => canvas.getContext("webgl2", options) as WebGL2RenderingContext | null;
    const strict = open({ failIfMajorPerformanceCaveat: true });
    const context = strict ?? open();
    if (!context) return "none";
    // Some browsers render in software without reporting it as a caveat, so read the name as well.
    const info = context.getExtension("WEBGL_debug_renderer_info");
    const renderer = String(context.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : context.RENDERER));
    // Hand the test context back at once; browsers allow only a few.
    context.getExtension("WEBGL_lose_context")?.loseContext();
    return strict && !softwareRenderer.test(renderer) ? "good" : "slow";
  } catch {
    return "none";
  }
}
