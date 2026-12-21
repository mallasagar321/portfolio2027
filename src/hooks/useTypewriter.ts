import { useEffect, useState } from "react";
import { prefersReducedMotion } from "./prefersReducedMotion";

// Types each word letter by letter, waits, deletes it, then moves on to the next word.
// Returns the text that should be visible right now.
export function useTypewriter(words: readonly string[]): string {
  const [text, setText] = useState(words[0]);

  useEffect(() => {
    // Visitors who reduce motion just see the first word, without animation.
    if (prefersReducedMotion()) return;

    let wordIndex = 0;
    let charCount = 0;
    let deleting = false;
    let timer = 0;

    function tick() {
      const word = words[wordIndex];
      charCount += deleting ? -1 : 1;
      setText(word.slice(0, charCount));

      let delay = deleting ? 35 : 75; // deleting is faster than typing
      if (!deleting && charCount === word.length) {
        deleting = true;
        delay = 1600; // pause on the finished word
      } else if (deleting && charCount === 0) {
        deleting = false;
        wordIndex = (wordIndex + 1) % words.length;
        delay = 350;
      }
      timer = window.setTimeout(tick, delay);
    }

    setText("");
    timer = window.setTimeout(tick, 500);
    return () => window.clearTimeout(timer);
  }, [words]);

  return text;
}
