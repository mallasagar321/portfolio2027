import { useEffect, useRef, useState } from "react";
import { prefersReducedMotion } from "../hooks/prefersReducedMotion";
import Icon from "./Icon";

// A thin progress bar at the top of the page and a "back to top" button that
// appears after the visitor has scrolled down a little.
export default function ScrollControls() {
  const bar = useRef<HTMLDivElement>(null);
  const [showTopButton, setShowTopButton] = useState(false);

  useEffect(() => {
    let frame = 0;

    function update() {
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      const progress = scrollable > 0 ? window.scrollY / scrollable : 0;
      // The CSS turns this number into transform: scaleX(...) (see features.css)
      bar.current?.style.setProperty("--progress", progress.toFixed(4));
      setShowTopButton(window.scrollY > 600);
      frame = 0;
    }

    // Wait for the next animation frame so we never update more than once per frame
    function onScroll() {
      if (!frame) frame = window.requestAnimationFrame(update);
    }

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <>
      <div className="scroll-progress" ref={bar} aria-hidden="true" />
      <button
        type="button"
        className={showTopButton ? "back-to-top is-shown" : "back-to-top"}
        aria-label="Back to top"
        tabIndex={showTopButton ? 0 : -1}
        onClick={() => window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? "auto" : "smooth" })}
      >
        <span className="icon-flipped">
          <Icon name="down" size={18} />
        </span>
      </button>
    </>
  );
}
