import Link from "next/link";
import { Enquiry } from "./components/enquiry";
import { Hero } from "./components/hero";
import { Packshot } from "./components/packshot";
import { ScentTrace } from "./components/scent-trace";
import { TourAtmosphere } from "./components/tour-atmosphere";
import { Icon } from "./components/ui-icon";
import { featuredPerfumes } from "./featured-perfumes";
import { catalogChapters, perfumeCount } from "./perfume-catalog";

const scentStages = [
  { stage: "top", label: "Top notes", description: "The first impression. Citrus and fresh herbs are often the first to come through." },
  { stage: "heart", label: "Middle notes", description: "The character that emerges as the opening softens. Florals and spices often take the lead here." },
  { stage: "base", label: "Base notes", description: "What lingers at the drydown. Woods, musks, and amber give the scent depth." },
] as const;

export default function Home() {
  return (
    <main id="main-content" className="home-tour">
      <TourAtmosphere />
      <Hero />

      <section className="collection section" id="perfumes" aria-labelledby="perfumes-title">
        <div className="container collection-spread">
          <div className="collection-intro">
            <h2 id="perfumes-title">The collection.</h2>
            <p>{perfumeCount} perfumes, from bright citrus to warm woods.</p>
            <Link className="button button--primary" href="/perfumes">Explore perfumes <Icon name="arrow" /></Link>
            <nav className="collection-contents" aria-label="Collection chapters">
              {catalogChapters.map((chapter) => (
                <Link key={chapter.id} href={`/perfumes#${chapter.id}`}>
                  {chapter.title} <span>{chapter.perfumes.length}</span>
                </Link>
              ))}
            </nav>
          </div>
          <div className="home-collection-art tour-visual">
            <ScentTrace />
            <Packshot perfume={featuredPerfumes[1]} decorative />
            <Packshot perfume={featuredPerfumes[0]} decorative />
          </div>
        </div>
      </section>

      <section className="about section" id="about" aria-labelledby="about-title">
        <div className="container about-copy">
          <h2 id="about-title">The care of a lab.<br /><em>The warmth of a gift.</em></h2>
          <p>Since 2024, Crescents Lab has blended small-batch eau de parfum with the care that goes into choosing a gift.</p>
          <p className="about-founder"><strong>Kurt Kobe Cabigao</strong><span>Founder and CEO</span></p>
          <a className="text-link" href="#guide">Get to know the notes <Icon name="arrow" /></a>
        </div>
      </section>

      <section className="guide section" id="guide" aria-labelledby="guide-title">
        <div className="container guide-grid">
          <div><h2 id="guide-title">From first spray<br />to drydown.</h2><p>See how a fragrance changes as it settles.</p></div>
          <div className="guide-steps">
            {scentStages.map(({ stage, label, description }) => (
              <details className={`catalog-note-preview--${stage}`} key={stage} name="fragrance-notes" open={stage === "top"}>
                <summary>{label}<span className="catalog-ingredients" aria-hidden="true" /><Icon name="plus" /></summary>
                <p>{description}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="contact section" id="contact" aria-labelledby="contact-title">
        <div className="container contact-grid">
          <div className="contact-copy">
            <h2 id="contact-title">Perfume enquiries.</h2>
            <p>Ask about a perfume, availability, or choosing a gift.</p>
            <ul className="contact-links" aria-label="Facebook contacts">
              <li>
                <a href="https://www.facebook.com/crescentslabph" target="_blank" rel="noopener noreferrer">
                  <span>Crescents Lab <small>Facebook</small></span><Icon name="external" />
                </a>
              </li>
              <li>
                <a href="https://www.facebook.com/Cabigao.kobe" target="_blank" rel="noopener noreferrer">
                  <span>Kurt Kobe Cabigao <small>Facebook</small></span><Icon name="external" />
                </a>
              </li>
            </ul>
          </div>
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
