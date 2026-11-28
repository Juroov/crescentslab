"use client";

import Link from "next/link";
import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type MouseEvent } from "react";
import { bottleLabel } from "../featured-perfumes";
import { catalogChapters, type CatalogPerfume } from "../perfume-catalog";
import { mountCollectionLoop } from "./collection-loop";
import { Packshot } from "./packshot";
import { PerfumeShowcase } from "./perfume-showcase";
import { ScentTrace } from "./scent-trace";
import { Icon } from "./ui-icon";

export function CollectionCarousel() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [playing, setPlaying] = useState(true);
  const tabs = useRef<HTMLDivElement>(null);

  function focusTab(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const count = catalogChapters.length;
    let next: number;
    switch (event.key) {
      case "ArrowLeft": next = (index - 1 + count) % count; break;
      case "ArrowRight": next = (index + 1) % count; break;
      case "Home": next = 0; break;
      case "End": next = count - 1; break;
      default: return;
    }
    event.preventDefault();
    setActiveIndex(next);
    tabs.current?.querySelectorAll("button")[next]?.focus();
  }

  return (
    <>
      <div className="collection-tabs" ref={tabs} role="tablist" aria-label="Perfume categories">
        {catalogChapters.map(({ id, title }, index) => (
          <button type="button" role="tab" key={id} id={`collection-tab-${id}`}
            aria-controls={`collection-panel-${id}`} aria-selected={index === activeIndex}
            tabIndex={index === activeIndex ? 0 : -1}
            onClick={() => setActiveIndex(index)} onKeyDown={(event) => focusTab(event, index)}>
            {title}
          </button>
        ))}
      </div>
      {catalogChapters.map(({ id, title, perfumes }, index) => (
        <div key={id} id={`collection-panel-${id}`} role="tabpanel"
          aria-labelledby={`collection-tab-${id}`} hidden={index !== activeIndex}>
          {index === activeIndex && (
            <PerfumeRail category={title} perfumes={perfumes} playing={playing}
              onTogglePlaying={() => setPlaying((previous) => !previous)} />
          )}
        </div>
      ))}
    </>
  );
}

const rotationDelay = 3400;
const railVisibility = .25;
const slideVisibility = .55;

function PerfumeRail({ category, perfumes, playing, onTogglePlaying }: {
  category: string;
  perfumes: readonly CatalogPerfume[];
  playing: boolean;
  onTogglePlaying: () => void;
}) {
  const panel = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLUListElement>(null);
  const loop = useRef<ReturnType<typeof mountCollectionLoop> | null>(null);
  const showcaseTrigger = useRef<HTMLElement | null>(null);
  const [showcase, setShowcase] = useState<{ index: number; open: boolean } | null>(null);
  const [inView, setInView] = useState(false);
  const canScroll = perfumes.length > 1;
  const showcasing = showcase?.open === true;

  useLayoutEffect(() => {
    if (!track.current || perfumes.length < 2) return;
    const instance = mountCollectionLoop(track.current, perfumes.length);
    loop.current = instance;
    return () => {
      loop.current = null;
      instance.dispose();
    };
  }, [perfumes.length]);

  useEffect(() => {
    const element = track.current;
    if (!element) return;

    const viewport = new IntersectionObserver(([entry]) => {
      setInView(entry.intersectionRatio >= railVisibility);
    }, { threshold: railVisibility });
    viewport.observe(element);

    const copies = new Map<string, HTMLLIElement[]>();
    for (const slide of element.querySelectorAll<HTMLLIElement>(".collection-slide")) {
      const id = slide.dataset.perfume;
      if (!id) continue;
      const group = copies.get(id);
      if (group) group.push(slide);
      else copies.set(id, [slide]);
    }

    // Keep each perfume's entrance state in sync across the invisible recenter.
    const visible = new Set<Element>();
    const slides = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.intersectionRatio >= slideVisibility) visible.add(entry.target);
        else visible.delete(entry.target);
      }
      for (const group of copies.values()) {
        const isVisible = group.some((slide) => visible.has(slide));
        for (const slide of group) slide.toggleAttribute("data-visible", isVisible);
      }
    }, { root: element, threshold: slideVisibility });
    for (const slide of element.children) slides.observe(slide);
    element.setAttribute("data-observed", "");

    return () => {
      viewport.disconnect();
      slides.disconnect();
      element.removeAttribute("data-observed");
    };
  }, []);

  useEffect(() => {
    const element = track.current;
    const controls = panel.current;
    if (!playing || !canScroll || !inView || showcasing || !element || !controls) return;

    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let timer: number | undefined;
    let pressedPointer: number | undefined;

    const canRotate = () => !document.hidden && !motion.matches && pressedPointer === undefined &&
      !controls.querySelector(":focus-visible:not(.collection-toggle)");

    const schedule = () => {
      window.clearTimeout(timer);
      if (!canRotate()) return;
      timer = window.setTimeout(() => {
        if (!canRotate()) return;
        loop.current?.step(1);
        schedule();
      }, rotationDelay);
    };

    const startPress = (event: PointerEvent) => {
      pressedPointer = event.pointerId;
      schedule();
    };
    const endPress = (event: PointerEvent) => {
      if (pressedPointer !== event.pointerId) return;
      pressedPointer = undefined;
      schedule();
    };

    const trackEvents = ["scroll", "pointermove"];
    for (const event of trackEvents) element.addEventListener(event, schedule, { passive: true });
    element.addEventListener("pointerdown", startPress, { passive: true });
    window.addEventListener("pointerup", endPress, { passive: true });
    window.addEventListener("pointercancel", endPress, { passive: true });
    controls.addEventListener("focusin", schedule);
    controls.addEventListener("focusout", schedule);
    document.addEventListener("visibilitychange", schedule);
    motion.addEventListener("change", schedule);
    schedule();

    return () => {
      window.clearTimeout(timer);
      for (const event of trackEvents) element.removeEventListener(event, schedule);
      element.removeEventListener("pointerdown", startPress);
      window.removeEventListener("pointerup", endPress);
      window.removeEventListener("pointercancel", endPress);
      controls.removeEventListener("focusin", schedule);
      controls.removeEventListener("focusout", schedule);
      document.removeEventListener("visibilitychange", schedule);
      motion.removeEventListener("change", schedule);
    };
  }, [canScroll, inView, playing, showcasing]);

  function browseWithKeyboard(event: KeyboardEvent<HTMLUListElement>) {
    if (event.target !== event.currentTarget || !canScroll) return;
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    loop.current?.step(event.key === "ArrowLeft" ? -1 : 1, true);
  }

  function openShowcase(event: MouseEvent<HTMLAnchorElement>, index: number, buffer: boolean) {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
    event.preventDefault();
    showcaseTrigger.current = buffer ? track.current : event.currentTarget;
    setShowcase({ index, open: true });
  }

  function browseShowcase(direction: -1 | 1) {
    setShowcase((current) => current && {
      ...current,
      index: (current.index + direction + perfumes.length) % perfumes.length,
    });
  }

  return (
    <div ref={panel}>
      <ul className="collection-track" ref={track} data-in-view={inView} tabIndex={0} aria-label={`${category} perfumes`}
        onKeyDown={browseWithKeyboard}>
        {(canScroll ? [-1, 0, 1] : [0]).flatMap((copy) => perfumes.map((perfume, index) => {
          const { id, name, house } = perfume;
          const buffer = copy !== 0;

          return (
            <li className="collection-slide" key={`${copy}-${id}`} data-perfume={id}
              data-buffer={buffer ? "" : undefined} aria-hidden={buffer || undefined}>
              <Link className="collection-product" href={`/perfumes#${id}`} prefetch={false} aria-haspopup="dialog"
                tabIndex={buffer ? -1 : undefined} onClick={(event) => openShowcase(event, index, buffer)}>
                <div className="collection-art">
                  <ScentTrace />
                  <Packshot perfume={bottleLabel(perfume)} decorative />
                </div>
                <div className="collection-caption">
                  <h3>{name} <Icon name="plus" /></h3>
                  <p>Inspired by {house}</p>
                </div>
              </Link>
            </li>
          );
        }))}
      </ul>
      <div className="collection-footer">
        <Link className="text-link" href="/perfumes">View all perfumes <Icon name="arrow" /></Link>
        <div className="collection-controls" role="group" aria-label="Browse perfumes">
          {canScroll && (
            <button className="collection-toggle" type="button"
              aria-label={playing ? "Pause perfume carousel" : "Play perfume carousel"}
              onClick={onTogglePlaying}><Icon name={playing ? "pause" : "play"} /></button>
          )}
          <button type="button" aria-label="Previous perfume in collection" aria-disabled={!canScroll}
            onClick={() => loop.current?.step(-1)}><Icon name="left" /></button>
          <button type="button" aria-label="Next perfume in collection" aria-disabled={!canScroll}
            onClick={() => loop.current?.step(1)}><Icon name="right" /></button>
        </div>
      </div>
      {showcase && (
        <PerfumeShowcase perfume={perfumes[showcase.index]} open={showcase.open} onBrowse={canScroll ? browseShowcase : undefined}
          onClose={() => {
            setShowcase((current) => current && { ...current, open: false });
            showcaseTrigger.current?.focus({ preventScroll: true });
          }} />
      )}
    </div>
  );
}
