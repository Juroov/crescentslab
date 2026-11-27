import Image from "next/image";
import { Wordmark } from "./components/brand";
import { Enquiry } from "./components/enquiry";
import { HeaderNav } from "./components/header-nav";
import { Hero } from "./components/hero";
import { Packshot } from "./components/packshot";
import { Icon } from "./components/ui-icon";
import { perfumes } from "./perfumes";

const links = [{ label: "Perfumes", url: "#perfumes" }, { label: "About", url: "#about" },
  { label: "Fragrance guide", url: "#guide" }, { label: "Contact", url: "#contact" }];

export default function Home() {
  return (
    <div id="top">
      <a href="#main-content" className="skip-link">Skip to content</a>
      <header className="header">
        <div className="container header-inner">
          <Wordmark />
          <HeaderNav />
        </div>
      </header>
      <main id="main-content">
        <Hero />

        <section className="collection section" id="perfumes" aria-labelledby="perfumes-title">
          <div className="container">
            <div className="section-top">
              <div><p className="eyebrow">Collection preview</p><h2 id="perfumes-title">The perfumes</h2></div>
              <p>From bright citrus softened by lavender to the quiet warmth of amber and vanilla.</p>
            </div>
            <div className="collection-grid">
              {perfumes.map((perfume) => (
                <article className="perfume-card" key={perfume.id}>
                  <div className={`perfume-visual perfume-visual--${perfume.tone}`}>
                    <Image className="card-ingredient" src={perfume.ingredient} alt="" width={320} height={250} sizes="(max-width: 620px) 180px, 235px" />
                    <Packshot perfume={perfume} />
                  </div>
                  <div className="perfume-details">
                    <div className="perfume-heading"><h3>{perfume.name}</h3><span>{perfume.size}</span></div>
                    <p>{perfume.description}</p>
                    <ul className="note-list" aria-label="Scent notes">{perfume.notes.map((note) => <li key={note}>{note}</li>)}</ul>
                    <a className="text-link" href="#contact" data-enquire={perfume.id}>Enquire about {perfume.name} <Icon name="arrow" /></a>
                  </div>
                </article>
              ))}
            </div>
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
            <Enquiry />
          </div>
        </section>
      </main>
      <footer className="footer"><div className="container footer-inner"><Wordmark /><nav aria-label="Footer">{links.map((link) => <a key={link.url} href={link.url}>{link.label}</a>)}</nav><a className="back-to-top" href="#top">Back to top <Icon name="up" /></a></div></footer>
    </div>
  );
}
