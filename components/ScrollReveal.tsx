"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { useEffect } from "react";

/**
 * Fades elements marked with `data-reveal` up into view as they scroll on screen (1.2 s, as in the design).
 * Mounted once in the root layout; it re-scans after every navigation. Each element animates once.
 */
export function ScrollReveal() {
  const pathname = usePathname();
  const search = useSearchParams();

  useEffect(() => {
    const items = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal]:not(.is-visible)"));
    const show = (el: Element) => el.classList.add("is-visible");
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) {
      items.forEach(show);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          show(entry.target);
          observer.unobserve(entry.target);
        }
      },
      { rootMargin: "0px 0px -6% 0px", threshold: 0 },
    );
    items.forEach((el) => observer.observe(el));
    // Safety net: anything already above the fold after 2.5 s is shown regardless.
    const safety = setTimeout(() => {
      items.forEach((el) => el.getBoundingClientRect().top < window.innerHeight && show(el));
    }, 2500);
    return () => { observer.disconnect(); clearTimeout(safety); };
  }, [pathname, search]);

  return null;
}
