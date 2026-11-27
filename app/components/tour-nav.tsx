"use client";

import { homeChapters, useHomeSection } from "./home-sections";

export function TourNav() {
  const current = useHomeSection();

  return (
    <nav className="tour-nav" aria-label="Homepage tour">
      <div className="container tour-nav-inner">
        {homeChapters.map(({ id, label }) => (
          <a key={id} href={`#${id}`} aria-current={id === current ? "location" : undefined}>{label}</a>
        ))}
      </div>
    </nav>
  );
}
