"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { PointerEvent } from "react";
import { perfumes } from "../perfumes";
import { Crescent } from "./brand";
import { Icon } from "./ui-icon";
import { Packshot } from "./packshot";
import type { createBottleScene } from "./bottle-scene";

const ingredients = [
  { position: "distant", cut: false },
  { position: "left", cut: false },
  { position: "right", cut: true },
  { position: "lower", cut: false },
  { position: "near", cut: true },
  { position: "upper", cut: true },
];

const detailImages = { citrus: "/images/mandarin-half.webp", amber: "/images/vanilla-blossom.webp" };

type Drag = { x: number; y: number; time: number; pointer: number; yawSpeed: number; pitchSpeed: number };

export function Hero() {
  const [active, setActive] = useState(0);
  const [ready, setReady] = useState(false);
  const perfume = perfumes[active];
  const hero = useRef<HTMLElement>(null);
  const host = useRef<HTMLDivElement>(null);
  const controller = useRef<ReturnType<typeof createBottleScene> | null>(null);
  const drag = useRef<Drag | null>(null);
  const parallaxFrame = useRef(0);
  const reducedMotion = useRef<MediaQueryList | null>(null);

  useEffect(() => {
    const element = host.current;
    if (!element) return;
    let alive = true;
    let instance: ReturnType<typeof createBottleScene> | undefined;
    const fallback = () => { if (alive) setReady(false); };
    const restore = () => { if (alive && instance) setReady(true); };
    element.addEventListener("webglcontextlost", fallback, true);
    element.addEventListener("webglcontextrestored", restore, true);
    void import("./bottle-scene").then(({ createBottleScene: create }) => {
      if (!alive) return;
      instance = create(element, perfumes[0]);
      controller.current = instance;
      setReady(true);
    }).catch(fallback);
    return () => {
      alive = false;
      element.removeEventListener("webglcontextlost", fallback, true);
      element.removeEventListener("webglcontextrestored", restore, true);
      instance?.dispose();
      controller.current = null;
    };
  }, []);

  useEffect(() => {
    const section = hero.current;
    if (!section) return;
    reducedMotion.current = matchMedia("(prefers-reduced-motion: reduce)");
    const observer = new IntersectionObserver(([entry]) => {
      section.toggleAttribute("data-offscreen", !entry.isIntersecting);
    });
    observer.observe(section);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(parallaxFrame.current);
    };
  }, []);

  useEffect(() => { if (ready) controller.current?.setPerfume(perfume); }, [perfume, ready]);

  function moveIngredients(x: number, y: number) {
    cancelAnimationFrame(parallaxFrame.current);
    parallaxFrame.current = requestAnimationFrame(() => {
      hero.current?.style.setProperty("--parallax-x", String(x));
      hero.current?.style.setProperty("--parallax-y", String(y));
    });
  }

  function move(event: PointerEvent<HTMLDivElement>) {
    const state = drag.current;
    if (state?.pointer === event.pointerId) {
      const dx = event.clientX - state.x;
      const dy = event.clientY - state.y;
      const elapsed = Math.max(event.timeStamp - state.time, 8);
      controller.current?.drag(dx * .012, dy * .006);
      drag.current = {
        x: event.clientX, y: event.clientY, time: event.timeStamp, pointer: event.pointerId,
        yawSpeed: state.yawSpeed * .28 + (dx / elapsed) * 8.64,
        pitchSpeed: state.pitchSpeed * .28 + (dy / elapsed) * 4.32,
      };
      return;
    }
    if (event.pointerType !== "mouse") return;
    const rect = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width * 2 - 1;
    const y = (event.clientY - rect.top) / rect.height * 2 - 1;
    controller.current?.hover(x, y);
  }

  function finishDrag(event: PointerEvent<HTMLDivElement>, momentum = false) {
    const state = drag.current;
    if (state?.pointer !== event.pointerId) return;
    drag.current = null;
    const carryVelocity = momentum && event.timeStamp - state.time < 100;
    controller.current?.endDrag(carryVelocity ? state.yawSpeed : 0, carryVelocity ? state.pitchSpeed : 0);
  }

  function stepPerfume(direction: number) {
    setActive((index) => (index + direction + perfumes.length) % perfumes.length);
  }

  return (
    <section ref={hero} className={`hero hero--${perfume.tone}`} aria-labelledby="hero-title"
      onPointerMove={(event) => {
        if (event.pointerType !== "mouse" || reducedMotion.current?.matches) return;
        const bounds = event.currentTarget.getBoundingClientRect();
        moveIngredients((event.clientX - bounds.left) / bounds.width * 2 - 1, (event.clientY - bounds.top) / bounds.height * 2 - 1);
      }} onPointerLeave={() => moveIngredients(0, 0)}>
      <div className="hero-inner">
        <p className="hero-origin">Small-batch eau de parfum</p>
        <h1 className="hero-title" id="hero-title" aria-label="Create scents with love.">
          <span className="hero-title-main">Create<br />{" "}scents</span>
          <em className="hero-signature">with<br />{" "}love<span>.</span></em>
        </h1>
        <div className="hero-copy">
          <p className="hero-description">Blended with the care of a lab and the warmth of a gift.</p>
          <a className="button hero-shop" href="#perfumes">Explore perfumes <span><Icon name="arrow" /></span></a>
        </div>

        <div className="showcase">
          <div className="studio-light" aria-hidden="true" />
          <div className="bottle-shadow" aria-hidden="true" />
          <div className="showcase-fallback" data-hidden={ready} aria-hidden={ready}><Packshot perfume={perfume} eager /></div>
          <div ref={host} className="bottle-canvas" data-ready={ready} role="img"
            aria-label={`Interactive 3D model of the Crescents Lab ${perfume.name} bottle`} aria-hidden={!ready}
            onPointerMove={move} onPointerLeave={() => controller.current?.hover(0, 0)}
            onPointerDown={(event) => {
              if (!ready || event.button !== 0 || drag.current) return;
              drag.current = { x: event.clientX, y: event.clientY, time: event.timeStamp, pointer: event.pointerId, yawSpeed: 0, pitchSpeed: 0 };
              controller.current?.beginDrag();
              event.currentTarget.setPointerCapture(event.pointerId);
            }}
            onPointerUp={(event) => finishDrag(event, true)} onPointerCancel={(event) => finishDrag(event)}
            onLostPointerCapture={(event) => finishDrag(event)} />
        </div>

        <div className="ingredient-field" aria-hidden="true">
          {ingredients.map(({ position, cut }) => (
            <div className={`ingredient ingredient--${position}`} key={position}>
              <div className="ingredient-drift">
                {perfumes.map((entry) => (
                  <Image key={entry.id} src={cut ? detailImages[entry.tone] : entry.ingredient} alt="" width={480} height={380}
                    unoptimized className={`ingredient-image ingredient-image--${entry.tone}`} />
                ))}
              </div>
            </div>
          ))}
          <i className="mote mote--1" /><i className="mote mote--2" /><i className="mote mote--3" /><i className="mote mote--4" />
        </div>

        <div className="scent-selector" role="group" aria-labelledby="featured-perfumes-title">
          <div className="scent-selector-top">
            <span id="featured-perfumes-title">Featured perfumes</span>
            <span className="scent-index" aria-hidden="true">{String(active + 1).padStart(2, "0")} / {String(perfumes.length).padStart(2, "0")}</span>
          </div>
          <div className="scent-cards">
            {perfumes.map((entry, index) => (
              <button key={entry.id} className={`scent-card scent-card--${entry.tone}`} type="button"
                aria-pressed={active === index} onClick={() => setActive(index)}>
                <span className="scent-card-photo" aria-hidden="true"><Packshot perfume={entry} /></span>
                <span className="scent-card-name">{entry.name}</span>
                <span className="scent-card-size">{entry.size}</span>
              </button>
            ))}
          </div>
          <div className="scent-arrows">
            <button type="button" aria-label="Previous perfume" onClick={() => stepPerfume(-1)}><Icon name="left" /></button>
            <button type="button" aria-label="Next perfume" onClick={() => stepPerfume(1)}><Icon name="right" /></button>
          </div>
          <span className="screen-reader" role="status">{perfume.name} selected</span>
        </div>

        <a className="hero-discover" href="#perfumes">
          <span className="discover-icon"><Crescent /></span>
          <span><small>Est. 2024</small>Discover the collection</span>
        </a>

        <div className="orbit-controls" data-ready={ready} role="group" aria-label="Bottle view">
          <button type="button" aria-label="Rotate bottle left" title="Rotate left" onClick={() => controller.current?.rotate(-Math.PI / 4)}><Icon name="left" /></button>
          <button type="button" aria-label="Reset bottle view" title="Reset view" onClick={() => controller.current?.reset()}><Icon name="reset" /></button>
          <button type="button" aria-label="Rotate bottle right" title="Rotate right" onClick={() => controller.current?.rotate(Math.PI / 4)}><Icon name="right" /></button>
        </div>
      </div>
    </section>
  );
}
