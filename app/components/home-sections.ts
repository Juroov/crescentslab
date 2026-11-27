"use client";

import { useEffect, useState } from "react";

export const homeChapters = [
  { id: "perfumes", label: "Collection" },
  { id: "about", label: "The studio" },
  { id: "guide", label: "Scent notes" },
  { id: "contact", label: "Contact" },
] as const;

export function useHomeSection(enabled = true) {
  const [current, setCurrent] = useState("top");

  useEffect(() => {
    if (!enabled || typeof IntersectionObserver === "undefined") return;
    const sections = [".hero", ...homeChapters.map(({ id }) => `#${id}`)]
      .map((selector) => document.querySelector(selector));
    let observer: IntersectionObserver;

    function observe() {
      observer?.disconnect();
      const height = document.documentElement.clientHeight;
      const readingLine = Math.round(height * .36);
      // Vertical percentage margins resolve against the root width.
      observer = new IntersectionObserver((entries) => {
        const entry = entries.find(({ isIntersecting }) => isIntersecting);
        if (entry) setCurrent(entry.target.id || "top");
      }, { rootMargin: `-${readingLine}px 0px -${height - readingLine - 1}px 0px` });
      for (const section of sections) {
        if (section) observer.observe(section);
      }
    }

    observe();
    window.addEventListener("resize", observe);
    return () => {
      window.removeEventListener("resize", observe);
      observer.disconnect();
    };
  }, [enabled]);

  return current;
}
