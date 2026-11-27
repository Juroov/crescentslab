"use client";

import { useRef, useState, type CSSProperties } from "react";
import { Packshot } from "../components/packshot";
import { Icon } from "../components/ui-icon";
import { bottleVolume } from "../featured-perfumes";
import { catalogChapters, type CatalogPerfume } from "../perfume-catalog";

const noteStages = [
  { id: "top", label: "Top notes" },
  { id: "heart", label: "Middle notes" },
  { id: "base", label: "Base notes" },
] as const;

function searchable(text: string) {
  return text.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}

const chaptersWithIndex = catalogChapters.map(({ perfumes, ...chapter }) => ({
  ...chapter,
  perfumes: perfumes.map((perfume) => ({
    perfume,
    index: searchable([perfume.name, perfume.house, ...Object.values(perfume.notes)].join(" ")),
  })),
}));

function PerfumeCard({ perfume: { id, name, house, notes } }: { perfume: CatalogPerfume }) {
  const labelNotes = noteStages.map(({ id }) => notes[id].split(", ", 1)[0]);
  const art = { "--note-art": `url(/images/notes/${id}.webp)` } as CSSProperties;

  return (
    <li className="catalog-card">
      <div className="catalog-identity">
        <h3>{name}</h3>
        <p>Inspired by {house}</p>
      </div>
      <div className="catalog-visual">
        <div className="catalog-bottle">
          <Packshot perfume={{ name, notes: labelNotes, size: bottleVolume }} decorative />
        </div>
        <div className="catalog-note-art" style={art} aria-hidden="true">
          {noteStages.map(({ id, label }) => (
            <div key={id} className={`catalog-note-preview catalog-note-preview--${id}`}>
              <span>{label}</span><span className="catalog-ingredients" />
            </div>
          ))}
        </div>
      </div>
      <details className="catalog-details">
        <summary aria-label={`Scent notes for ${name}`}>Scent notes <Icon name="plus" /></summary>
        <dl className="catalog-notes">
          {noteStages.map(({ id, label }) => (
            <div key={id}>
              <dt>{label}</dt>
              <dd>{notes[id]}</dd>
            </div>
          ))}
        </dl>
      </details>
    </li>
  );
}

export function CollectionBrowser() {
  const [query, setQuery] = useState("");
  const searchInput = useRef<HTMLInputElement>(null);
  const terms = searchable(query).split(" ").filter(Boolean);
  const chapters = chaptersWithIndex.map(({ perfumes, ...chapter }) => ({
    ...chapter,
    perfumes: perfumes.filter(({ index }) => terms.every((term) => index.includes(term))),
  })).filter(({ perfumes }) => perfumes.length > 0);
  const count = chapters.reduce((sum, { perfumes }) => sum + perfumes.length, 0);

  function clearSearch() {
    setQuery("");
    searchInput.current?.focus();
  }

  return (
    <>
      <div className="container catalog-tools" role="search" aria-label="Perfume collection">
        <div className="catalog-search">
          <Icon name="search" />
          <label htmlFor="catalog-query" className="screen-reader">Search perfumes by name, house or note</label>
          <input id="catalog-query" ref={searchInput} type="search" placeholder="Search by name, house or note"
            value={query} onChange={(event) => setQuery(event.target.value)} />
          {query && <button type="button" aria-label="Clear search" onClick={clearSearch}><Icon name="close" /></button>}
        </div>
        <p className="catalog-count" role="status">{count} {count === 1 ? "fragrance" : "fragrances"}</p>
      </div>

      {chapters.length > 0 && (
        <nav className="catalog-index" aria-label="Collection chapters">
          <div className="container catalog-index-inner">
            {chapters.map(({ id, title, perfumes }) => (
              <a key={id} href={`#${id}`}>{title}<span aria-hidden="true">{perfumes.length}</span></a>
            ))}
          </div>
        </nav>
      )}

      <div className="container catalog-contents">
        {count === 0 && (
          <div className="catalog-empty">
            <h2>No matching perfumes</h2>
            <p>Try another name, fragrance house, or note.</p>
            <button className="button button--secondary" type="button" onClick={clearSearch}>Clear search</button>
          </div>
        )}
        {chapters.map(({ id, title, perfumes }) => (
          <section className="catalog-chapter" key={id} id={id} aria-labelledby={`${id}-title`}>
            <div className="catalog-chapter-heading"><h2 id={`${id}-title`}>{title}</h2></div>
            <ul className="catalog-list" role="list">
              {perfumes.map(({ perfume }) => <PerfumeCard key={perfume.id} perfume={perfume} />)}
            </ul>
          </section>
        ))}
      </div>
    </>
  );
}
