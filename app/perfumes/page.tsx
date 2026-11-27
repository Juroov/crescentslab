import type { Metadata } from "next";
import Link from "next/link";
import { Packshot } from "../components/packshot";
import { Icon } from "../components/ui-icon";
import { catalogChapters, perfumeCount } from "../perfume-catalog";
import { featuredPerfumes } from "../featured-perfumes";

export const metadata: Metadata = {
  title: "The Perfume Collection | Crescents Lab",
  description: "Browse the Crescents Lab collection and compare the top, heart, and base notes of each scent.",
};

const noteLabels = { top: "Top", heart: "Heart", base: "Base" } as const;

export default function PerfumeCatalog() {
  return (
    <main className="catalog" id="main-content">
      <header className="container catalog-cover">
        <div className="catalog-cover-copy">
          <Link href="/" className="text-link catalog-home"><Icon name="left" /> Home</Link>
          <h1>The perfume<br /><em>collection.</em></h1>
          <p>Explore {perfumeCount} Crescents Lab scents. Each profile names its inspiration and follows the fragrance from first spray to drydown.</p>
        </div>
        <div className="catalog-cover-image">
          <Packshot perfume={featuredPerfumes[0]} eager />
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
              <h2 id={`${id}-title`}>{title}</h2>
              <span>{perfumes.length} perfumes</span>
            </div>
            <ul className="catalog-list" role="list">
              {perfumes.map(({ id, name, house, notes }) => (
                <li className="catalog-row" key={id}>
                  <div className="catalog-identity">
                    <h3>{name}</h3>
                    <p>Inspired by {house}</p>
                  </div>
                  <dl className="catalog-notes" aria-label={`Notes for ${name}`}>
                    {(["top", "heart", "base"] as const).map((stage) => (
                      <div key={stage}>
                        <dt>{noteLabels[stage]} notes</dt>
                        <dd>{notes[stage]}</dd>
                      </div>
                    ))}
                  </dl>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>

      <section className="catalog-end" aria-labelledby="catalog-end-title">
        <div className="container catalog-end-inner">
          <h2 id="catalog-end-title">Have a scent in mind?</h2>
          <Link className="button button--primary" href="/#contact">Ask about a perfume <Icon name="arrow" /></Link>
        </div>
      </section>
    </main>
  );
}
