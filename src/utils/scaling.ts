export interface ViewSize {
  width: number;
  height: number;
  /** CSS scale to apply to the canvas. */
  cssZoom: number;
}

/**
 * Picks a whole number of physical screen pixels per game pixel,
 * so pixel art stays sharp.
 */
export function computeView(cssWidth: number, cssHeight: number, dpr: number, targetShort: number): ViewSize {
  const physW = Math.max(1, Math.floor(cssWidth * dpr));
  const physH = Math.max(1, Math.floor(cssHeight * dpr));
  const zoom = Math.max(1, Math.round(Math.min(physW, physH) / targetShort));
  return {
    width: Math.floor(physW / zoom),
    height: Math.floor(physH / zoom),
    cssZoom: zoom / dpr,
  };
}
