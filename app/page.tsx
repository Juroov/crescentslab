import Image from "next/image";
import Link from "next/link";
import { Enquiry } from "./components/enquiry";
import { Hero } from "./components/hero";
import { Icon } from "./components/ui-icon";
import { catalogChapters, perfumeCount } from "./perfume-catalog";

export default function Home() {
  return (
    <main id="main-content">
      <Hero />

      <section className="collection section" id="perfumes" aria-labelledby="perfumes-title">
        <div className="container collection-spread">
          <div className="collection-intro">
            <h2 id="perfumes-title">The collection.</h2>
            <p>{perfumeCount} perfumes, from bright citrus openings to warm woods and soft musks.</p>
            <Link className="button button--primary" href="/perfumes">Explore perfumes <Icon name="arrow" /></Link>
          </div>
          <nav className="collection-contents" aria-label="Collection chapters">
            {catalogChapters.map((chapter) => (
              <Link key={chapter.id} href={`/perfumes#${chapter.id}`}>
                {chapter.title} <span>{chapter.perfumes.length} scents</span>
              </Link>
            ))}
          </nav>
        </div>
      </section>

      <section className="about section" id="about" aria-labelledby="about-title">
        <div className="container about-grid">
          <div className="about-photo">
            <Image src="/images/perfume-atelier.webp" alt="Glass pipette, perfume vial, and paper scent strips in warm window light" fill sizes="(max-width: 760px) 92vw, 44vw" />
          </div>
          <div className="about-copy">
            <p className="eyebrow">About Crescents Lab</p>
            <h2 id="about-title">The care of a lab.<br /><em>The warmth of a gift.</em></h2>
            <p>Founded in 2024, Crescents Lab creates small-batch eau de parfum. We describe every scent plainly, from the first spray to the drydown, so you can start with the notes you already love.</p>
            <a className="text-link" href="#guide">Get to know the notes <Icon name="arrow" /></a>
          </div>
        </div>
      </section>

      <section className="guide section" id="guide" aria-labelledby="guide-title">
        <div className="container guide-grid">
          <div><p className="eyebrow">Fragrance guide</p><h2 id="guide-title">From first spray<br />to drydown.</h2><p>A perfume changes as it settles. Give each stage time before deciding how it feels on you.</p></div>
          <div className="guide-steps">
            <details name="fragrance-notes" open><summary>Top notes <Icon name="plus" /></summary><p>These are the notes you notice first. Citrus often gives a fragrance its initial brightness.</p></details>
            <details name="fragrance-notes"><summary>Heart notes <Icon name="plus" /></summary><p>As the opening softens, the heart gives the scent its main character. This is often where florals, herbs, or spices become easier to pick out.</p></details>
            <details name="fragrance-notes"><summary>Base notes <Icon name="plus" /></summary><p>The drydown is what stays after the lighter notes fade. Amber, woods, vanilla, and musks often give it warmth and depth.</p></details>
          </div>
        </div>
      </section>

      <section className="contact section" id="contact" aria-labelledby="contact-title">
        <div className="container contact-grid">
          <div><p className="eyebrow">Contact</p><h2 id="contact-title">Let’s talk scents.</h2><p>Ask about a perfume, availability, or choosing a gift. You can copy your enquiry and share it with Crescents Lab.</p></div>
          <Enquiry chapters={catalogChapters.map(({ id, title, perfumes }) => ({
            id,
            title,
            perfumes: perfumes.map(({ id, name }) => ({ id, name })),
          }))} />
        </div>
      </section>
    </main>
  );
}
