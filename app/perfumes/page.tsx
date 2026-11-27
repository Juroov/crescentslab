import type { Metadata } from "next";
import Link from "next/link";
import { Packshot } from "../components/packshot";
import { Icon } from "../components/ui-icon";
import { featuredPerfumes } from "../featured-perfumes";
import { CollectionBrowser } from "./collection-browser";

export const metadata: Metadata = {
  title: "The Perfume Collection | Crescents Lab",
  description: "Browse the Crescents Lab collection and compare the top, heart, and base notes of each scent.",
};

export default function PerfumeCatalog() {
  return (
    <main className="catalog" id="main-content">
      <header className="container catalog-cover">
        <div className="catalog-cover-copy">
          <h1>The perfume<br />collection.</h1>
          <p>Explore the notes behind each Crescents Lab fragrance.</p>
        </div>
        <div className="catalog-cover-image">
          <Packshot perfume={featuredPerfumes[1]} eager decorative />
          <Packshot perfume={featuredPerfumes[0]} eager decorative />
        </div>
      </header>

      <CollectionBrowser />

      <section className="catalog-end" aria-labelledby="catalog-end-title">
        <div className="container catalog-end-inner">
          <h2 id="catalog-end-title">Have a scent in mind?</h2>
          <Link className="button button--primary" href="/#contact">Ask about a perfume <Icon name="arrow" /></Link>
        </div>
      </section>
    </main>
  );
}
