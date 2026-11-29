import type { CSSProperties } from "react";

/**
 * Spread onto an element to fade it up into view on scroll (see components/ScrollReveal.tsx).
 * `step` staggers siblings: each step waits a further 90 ms.
 */
export function reveal(step = 0): { "data-reveal": ""; style: CSSProperties } {
  return { "data-reveal": "", style: { "--reveal-delay": `${step * 90}ms` } as CSSProperties };
}
