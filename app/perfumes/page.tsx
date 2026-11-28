import type { Metadata } from "next";
import type { CSSProperties } from "react";
import Link from "next/link";
import { Packshot } from "../components/packshot";
import { ScentTrace } from "../components/scent-trace";
import { MotionWords, ScrollHeading } from "../components/text-motion";
import { Icon } from "../components/ui-icon";
import { catalogChapters, perfumeCount, perfumeNoteStages } from "../perfume-catalog";
import { bottleVolume, featuredPerfumes } from "../featured-perfumes";

export const metadata: Metadata = {
  title: "The Perfume Collection | Crescents Lab",
  description: "Browse the Crescents Lab collection and compare the top, heart, and base notes of each scent.",
};

export default function PerfumeCatalog() {
  return (
    <main className="catalog" id="main-content">
      <header className="container catalog-cover">
        <div className="catalog-cover-copy">
          <h1 data-text-motion="entrance">
            <MotionWords text="The perfume" /><br />{" "}<MotionWords text="collection." start={2} />
          </h1>
          <p>{perfumeCount} fragrances to explore</p>
        </div>
        <div className="catalog-cover-image">
          <ScentTrace />
          <Packshot perfume={featuredPerfumes[1]} eager decorative />
          <Packshot perfume={featuredPerfumes[0]} eager decorative />
        </div>
      </header>

      <nav className="catalog-index" aria-label="Collection chapters">
        <div className="container catalog-index-inner">
          {catalogChapters.map(({ id, title, perfumes }) => (
            <a key={id} href={`#${id}`}>{title}<span aria-hidden="true">{perfumes.length}</span></a>
          ))}
        </div>
      </nav>

      <div className="container catalog-contents">
        {catalogChapters.map(({ id, title, perfumes }) => (
          <section className="catalog-chapter" key={id} id={id} aria-labelledby={`${id}-title`}>
            <div className="catalog-chapter-heading">
              <ScrollHeading id={`${id}-title`}><MotionWords text={title} /></ScrollHeading>
            </div>
            <ul className="catalog-list" role="list">
              {perfumes.map(({ id, name, house, notes }) => {
                const labelNotes = perfumeNoteStages.map((stage) => notes[stage.id].split(", ", 1)[0]);
                const art = { "--note-art": `url(/images/notes/${id}.webp)` } as CSSProperties;

                return (
                  <li className="catalog-card" key={id} id={id}>
                    <div className="catalog-identity">
                      <h3>{name}</h3>
                      <p>Inspired by {house}</p>
                    </div>
                    <div className="catalog-visual">
                      <div className="catalog-bottle">
                        <Packshot perfume={{ name, notes: labelNotes, size: bottleVolume }} decorative />
                      </div>
                      <div className="catalog-note-art" style={art} aria-hidden="true">
                        {perfumeNoteStages.map(({ id, label }) => (
                          <div key={id} className={`catalog-note-preview catalog-note-preview--${id}`}>
                            <span>{label}</span><span className="catalog-ingredients" />
                          </div>
                        ))}
                      </div>
                    </div>
                    <details className="catalog-details">
                      <summary aria-label={`Scent notes for ${name}`}>Scent notes <Icon name="plus" /></summary>
                      <dl className="catalog-notes">
                        {perfumeNoteStages.map(({ id, label }) => (
                          <div key={id}>
                            <dt>{label}</dt>
                            <dd>{notes[id]}</dd>
                          </div>
                        ))}
                      </dl>
                    </details>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>

      <section className="catalog-end" aria-labelledby="catalog-end-title">
        <div className="container catalog-end-inner">
          <ScrollHeading id="catalog-end-title"><MotionWords text="Have a scent in mind?" /></ScrollHeading>
          <Link className="button button--primary" href="/#contact">Ask about a perfume <Icon name="arrow" /></Link>
        </div>
      </section>
    </main>
  );
}
