// True when the visitor asked their operating system to reduce animations.
// Animated features check this and fall back to a static version.
export function prefersReducedMotion(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
