"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";

// Adapted from React Bits Blur Text and Scroll Reveal for the site's inline heading layout.
// https://reactbits.dev/text-animations/blur-text
// https://reactbits.dev/text-animations/scroll-reveal
export function MotionWords({ text, start = 0 }: { text: string; start?: number }) {
  let wordIndex = start;

  // Keep actual spaces and whole glyph runs so wrapping and kerning follow the original font.
  return text.split(/(\s+)/u).map((piece, index) => {
    if (!piece.trim()) return piece;
    const style = { "--text-index": wordIndex++ } as CSSProperties;
    return (
      <span className="text-motion-word" style={style} key={index}>
        <span className="text-motion-ink">{piece}</span>
      </span>
    );
  });
}

export function ScrollHeading({ id, children }: { id: string; children: ReactNode }) {
  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const element = heading.current;
    if (!element || typeof IntersectionObserver === "undefined") return;

    element.dataset.textObserved = "";
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.intersectionRatio < .4) return;
      element.dataset.textVisible = "";
      observer.disconnect();
    }, { threshold: .4, rootMargin: "0px 0px -24px" });
    observer.observe(element);

    return () => {
      observer.disconnect();
      delete element.dataset.textObserved;
      delete element.dataset.textVisible;
    };
  }, []);

  return <h2 id={id} ref={heading}>{children}</h2>;
}
