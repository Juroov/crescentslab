"use client";

import { useEffect, useState } from "react";

const sections = [
  { label: "Home", href: "#top", section: ".hero" },
  { label: "Perfumes", href: "#perfumes", section: "#perfumes" },
  { label: "About", href: "#about", section: "#about" },
  { label: "Fragrance guide", href: "#guide", section: "#guide" },
  { label: "Contact us", href: "#contact", section: "#contact" },
];

export function HeaderNav() {
  const [current, setCurrent] = useState("#top");

  useEffect(() => {
    const hrefs = new Map<Element, string>();
    const observer = new IntersectionObserver((entries) => {
      const entry = entries.find((item) => item.isIntersecting);
      const href = entry && hrefs.get(entry.target);
      if (href) setCurrent(href);
    }, { rootMargin: "-25% 0px -64% 0px" });
    for (const { section, href } of sections) {
      const element = document.querySelector(section);
      if (!element) continue;
      hrefs.set(element, href);
      observer.observe(element);
    }
    return () => observer.disconnect();
  }, []);

  return (
    <>
      <nav aria-label="Main navigation">
        {sections.slice(0, -1).map(({ label, href }) => (
          <a href={href} key={href} aria-current={current === href ? "location" : undefined}>{label}</a>
        ))}
      </nav>
      <a className="header-cta" href="#contact" aria-current={current === "#contact" ? "location" : undefined}>Contact us</a>
    </>
  );
}
