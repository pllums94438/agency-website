// §6.4: a software WebGL renderer (no usable GPU: headless Chrome / Lighthouse, a blocklisted
// driver, hardware acceleration off) draws every frame on the CPU and blocks the main thread, so
// the hero keeps its poster instead. HeroSceneLoader probes before it loads the 3D chunk (mid/high
// tier only; low tier never creates a context).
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

/**
 * Creates a throwaway WebGL2 context, reads its renderer and releases the context at once.
 * True when no GPU would draw the scene (or no context could be created).
 */
export function probeSoftwareRenderer(): boolean {
  const gl = document.createElement('canvas').getContext('webgl2');
  if (!gl) return true;
  const software = isSoftwareRenderer(readRenderer(gl));
  gl.getExtension('WEBGL_lose_context')?.loseContext();
  return software;
}

/**
 * Development only: a forced `?tier=` (useDeviceTier) keeps the canvas on a software renderer, so
 * headless Chromium can render the scene (`pnpm hero:poster`, CSP checks). False in production.
 */
export const allowSoftwareRenderer =
  process.env.NODE_ENV === 'development'
    ? () => new URLSearchParams(window.location.search).has('tier')
    : () => false;
