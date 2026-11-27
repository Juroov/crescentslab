"use client";

import { homeChapters, useHomeSection } from "./home-sections";

export function TourAtmosphere() {
  const current = useHomeSection();

  return (
    <div className="tour-atmosphere" data-chapter={current} aria-hidden="true">
      <div className="tour-lights">
        <span data-light="top" />
        {homeChapters.map((id) => <span key={id} data-light={id} />)}
      </div>
    </div>
  );
}
