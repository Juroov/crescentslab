import Link from "next/link";
import { useId, useLayoutEffect, useRef, type CSSProperties } from "react";
import { bottleLabel } from "../featured-perfumes";
import { perfumeNoteStages, type CatalogPerfume } from "../perfume-catalog";
import { Packshot } from "./packshot";
import { PerfumeAccords } from "./perfume-accords";
import { ScentTrace } from "./scent-trace";
import { Icon } from "./ui-icon";

export function PerfumeShowcase({ perfume, open, onClose, onBrowse }: {
  perfume: CatalogPerfume;
  open: boolean;
  onClose: () => void;
  onBrowse?: (direction: -1 | 1) => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const titleAnimation = useRef<Animation | null>(null);
  const titleId = useId();
  const { noteArtwork } = perfume;
  const art = noteArtwork ? { "--note-art": `url(${noteArtwork})` } as CSSProperties : undefined;

  useLayoutEffect(() => {
    const element = dialog.current;
    if (open && element && !element.open) element.showModal();
  }, [open]);

  useLayoutEffect(() => {
    body.current?.scrollTo({ top: 0, behavior: "instant" });
  }, [perfume.id]);

  function browse(direction: -1 | 1) {
    onBrowse?.(direction);
    const heading = title.current;
    titleAnimation.current?.cancel();
    if (!heading || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    titleAnimation.current = heading.animate([
      { opacity: .2, transform: `translateX(${direction * 16}px)`, clipPath: "inset(55% -8px -6px)" },
      { opacity: 1, transform: "none", clipPath: "inset(-6px -8px)" },
    ], {
      duration: 320,
      easing: getComputedStyle(heading).getPropertyValue("--ease-out").trim(),
    });
  }

  return (
    <dialog className="perfume-showcase" ref={dialog} aria-labelledby={titleId}
      onClose={() => {
        titleAnimation.current?.cancel();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) event.currentTarget.close();
      }}
      onKeyDown={(event) => {
        if (event.key !== "Tab") return;
        const controls = event.currentTarget.querySelectorAll<HTMLElement>("button:not([disabled]), a[href]");
        const first = controls[0];
        const last = controls[controls.length - 1];
        if (event.target !== (event.shiftKey ? first : last)) return;
        event.preventDefault();
        (event.shiftKey ? last : first).focus();
      }}>
      <button className="perfume-showcase-close" type="button" aria-label="Close perfume showcase"
        onClick={() => dialog.current?.close()}><Icon name="close" /></button>
      <div className="perfume-showcase-frame">
        <div className="perfume-showcase-body" ref={body}>
          <header className="perfume-showcase-heading" aria-live="polite">
            <h2 id={titleId} ref={title}>{perfume.name}</h2>
            <p>Inspired by {perfume.house}</p>
            <PerfumeAccords accords={perfume.accords} />
          </header>
          <div className="perfume-showcase-art">
            <ScentTrace />
            <Packshot perfume={bottleLabel(perfume)} eager decorative />
          </div>
          <dl className="perfume-showcase-notes" style={art}>
            {perfumeNoteStages.map(({ id, label }) => (
              <div className={`catalog-note-preview--${id}`} key={id}>
                <dt>{label}</dt>
                <dd><span>{perfume.notes[id]}</span>{noteArtwork && <span className="catalog-ingredients" aria-hidden="true" />}</dd>
              </div>
            ))}
          </dl>
        </div>
        <footer className="perfume-showcase-footer">
          <Link className="text-link" href={`/perfumes#${perfume.id}`} prefetch={false}>
            View in catalog <Icon name="arrow" />
          </Link>
          {onBrowse && (
            <div className="collection-controls" role="group" aria-label="Browse showcased perfumes">
              <button type="button" aria-label="Previous perfume in showcase" onClick={() => browse(-1)}><Icon name="left" /></button>
              <button type="button" aria-label="Next perfume in showcase" onClick={() => browse(1)}><Icon name="right" /></button>
            </div>
          )}
        </footer>
      </div>
    </dialog>
  );
}
