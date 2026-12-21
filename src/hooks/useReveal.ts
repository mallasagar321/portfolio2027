import { useEffect } from "react";
import { prefersReducedMotion } from "./prefersReducedMotion";

// Fades elements in the first time they scroll into view.
// Any element with the attribute data-reveal takes part. The CSS in features.css
// hides them only after the "reveal-ready" class is added here, so the page is
// never left blank if JavaScript or IntersectionObserver is unavailable.
export function useReveal() {
  useEffect(() => {
    if (prefersReducedMotion() || !("IntersectionObserver" in window)) return;

    const root = document.documentElement;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target); // animate only once
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" },
    );

    document.querySelectorAll("[data-reveal]").forEach((element) => observer.observe(element));
    root.classList.add("reveal-ready");

    return () => {
      observer.disconnect();
      root.classList.remove("reveal-ready");
    };
  }, []);
}
