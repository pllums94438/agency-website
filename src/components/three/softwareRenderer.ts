// §6.4: a software WebGL renderer (no usable GPU: headless Chrome / Lighthouse, a blocklisted
// driver, hardware acceleration off) draws every frame on the CPU and blocks the main thread, so
// the hero keeps its poster instead. Checked once the canvas exists (mid/high tier only; low tier
// never creates a context).
const SOFTWARE_RENDERERS = /swiftshader|llvmpipe|softpipe|software|basic render/i;

export function isSoftwareRenderer(renderer: string | null | undefined): boolean {
  return Boolean(renderer && SOFTWARE_RENDERERS.test(renderer));
}

/** The unmasked renderer string, or null when the browser hides it. */
export function readRenderer(gl: WebGLRenderingContext | WebGL2RenderingContext): string | null {
  const info = gl.getExtension('WEBGL_debug_renderer_info');
  const renderer: unknown = gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER);
  return typeof renderer === 'string' ? renderer : null;
}
