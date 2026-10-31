// §6.5, C5: runs in <head> before first paint. Adds `js` to <html> only when reduced motion is
// off, so CSS can hide reveal targets (`html.js [data-reveal]`). Without JS, or with reduced
// motion on, nothing is ever hidden.
export const JS_GATE_SCRIPT =
  "if(!window.matchMedia('(prefers-reduced-motion: reduce)').matches)document.documentElement.classList.add('js')";
