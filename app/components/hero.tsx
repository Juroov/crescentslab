"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { PointerEvent } from "react";
import { perfumes } from "../perfumes";
import { Crescent } from "./brand";
import { Packshot } from "./packshot";
import type { createBottleScene } from "./bottle-scene";

const ingredients = [
  { id: "distant", detail: false },
  { id: "left", detail: false },
  { id: "right", detail: true },
  { id: "lower", detail: false },
  { id: "near", detail: true },
  { id: "upper", detail: true },
];

const detailImages = {
  citrus: "/images/mandarin-half.webp",
  amber: "/images/vanilla-blossom.webp",
};

type Drag = { x: number; y: number; time: number; pointer: number; velocity: number };

export function Hero() {
  const [active, setActive] = useState(0);
  const [ready, setReady] = useState(false);
  const perfume = perfumes[active];
  const hero = useRef<HTMLElement>(null);
  const host = useRef<HTMLDivElement>(null);
  const controller = useRef<ReturnType<typeof createBottleScene> | null>(null);
  const drag = useRef<Drag | null>(null);
  const pointerFrame = useRef(0);

  useEffect(() => {
    const element = host.current;
    const section = hero.current;
    if (!element) return;
    let alive = true;
    let instance: ReturnType<typeof createBottleScene> | undefined;
    const fallback = () => { if (alive) setReady(false); };
    const restore = () => { if (alive && instance) setReady(true); };
    const visibility = new IntersectionObserver(([entry]) => {
      section?.toggleAttribute("data-offscreen", !entry.isIntersecting);
    });
    if (section) visibility.observe(section);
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
      cancelAnimationFrame(pointerFrame.current);
      visibility.disconnect();
      element.removeEventListener("webglcontextlost", fallback, true);
      element.removeEventListener("webglcontextrestored", restore, true);
      instance?.dispose();
      controller.current = null;
    };
  }, []);

  useEffect(() => { if (ready) controller.current?.setPerfume(perfume); }, [perfume, ready]);

  function setParallax(x: number, y: number) {
    if (pointerFrame.current) cancelAnimationFrame(pointerFrame.current);
    pointerFrame.current = requestAnimationFrame(() => {
      hero.current?.style.setProperty("--parallax-x", String(x));
      hero.current?.style.setProperty("--parallax-y", String(y));
    });
  }

  function move(event: PointerEvent<HTMLElement>) {
    const state = drag.current;
    if (state?.pointer === event.pointerId) {
      const dx = event.clientX - state.x;
      const dy = event.clientY - state.y;
      const elapsed = Math.max(event.timeStamp - state.time, 8);
      controller.current?.drag(dx * .012, dy * .006);
      drag.current = {
        x: event.clientX, y: event.clientY, time: event.timeStamp, pointer: event.pointerId,
        velocity: state.velocity * .28 + (dx / elapsed) * 8.64,
      };
      return;
    }
    if (event.pointerType !== "mouse") return;
    const rect = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width * 2 - 1;
    const y = (event.clientY - rect.top) / rect.height * 2 - 1;
    controller.current?.hover(x, y);
    setParallax(x, y);
  }

  function finishDrag(event: PointerEvent<HTMLDivElement>, momentum = false) {
    const state = drag.current;
    if (state?.pointer !== event.pointerId) return;
    drag.current = null;
    const velocity = momentum && event.timeStamp - state.time < 100 ? state.velocity : 0;
    controller.current?.endDrag(velocity);
  }

  function step(direction: number) {
    setActive((index) => (index + direction + perfumes.length) % perfumes.length);
  }

  return (
    <section ref={hero} className={`hero hero--${perfume.tone}`} aria-labelledby="hero-title" onPointerMove={move}
      onPointerLeave={() => { controller.current?.hover(0, 0); setParallax(0, 0); }}>
      <div className="hero-inner">
        <p className="hero-origin">Small-batch eau de parfum</p>
        <h1 className="hero-title" id="hero-title" aria-label="Create scents with love.">
          <span className="hero-title-main">Create<br />{" "}scents</span>
          <em className="hero-signature">with<br />{" "}love<span>.</span></em>
        </h1>

        <div className="hero-copy">
          <p className="hero-description">Blended with the care of a lab<br className="hero-linebreak" /> and the warmth of a gift.</p>
          <a className="button hero-shop" href="#perfumes">Explore perfumes <span aria-hidden="true">↗</span></a>
        </div>

        <div className="showcase">
          <div className="studio-light" aria-hidden="true" />
          <div className="bottle-shadow" aria-hidden="true" />
          <div className="showcase-fallback" data-hidden={ready} aria-hidden={ready}><Packshot perfume={perfume} eager /></div>
          <div ref={host} className="bottle-canvas" data-ready={ready} role="img"
            aria-label={`Interactive 3D model of the Crescents Lab ${perfume.name} bottle`} aria-hidden={!ready}
            onPointerDown={(event) => {
              if (!ready || event.button !== 0 || drag.current) return;
              drag.current = { x: event.clientX, y: event.clientY, time: event.timeStamp, pointer: event.pointerId, velocity: 0 };
              controller.current?.beginDrag();
              event.currentTarget.setPointerCapture(event.pointerId);
            }}
            onPointerUp={(event) => finishDrag(event, true)} onPointerCancel={(event) => finishDrag(event)}
            onLostPointerCapture={(event) => finishDrag(event)} />
        </div>

        <div className="ingredient-field" aria-hidden="true">
          {ingredients.map(({ id, detail }) => (
            <div className={`ingredient ingredient--${id}`} key={id}>
              <div className="ingredient-drift">
                {perfumes.map((entry) => (
                  <Image key={entry.id} src={detail ? detailImages[entry.tone] : entry.ingredient} alt="" width={480} height={380}
                    unoptimized className={`ingredient-image ingredient-image--${entry.tone}`} />
                ))}
              </div>
            </div>
          ))}
          <i className="mote mote--1" /><i className="mote mote--2" /><i className="mote mote--3" /><i className="mote mote--4" />
        </div>

        <div className="scent-selector" role="group" aria-label="Featured perfumes">
          <div className="scent-selector-top"><span>Featured perfumes</span><span className="scent-index">0{active + 1} / 0{perfumes.length}</span></div>
          <div className="scent-cards">
            {perfumes.map((entry, index) => (
              <button key={entry.id} className={`scent-card scent-card--${entry.tone}`} type="button"
                aria-pressed={active === index} onClick={() => setActive(index)}>
                <div className="scent-card-photo" aria-hidden="true"><Packshot perfume={entry} /></div>
                <span className="scent-card-name">{entry.name}</span>
                <span className="scent-card-size">{entry.size}</span>
              </button>
            ))}
          </div>
          <div className="scent-arrows">
            <button type="button" aria-label="Previous perfume" onClick={() => step(-1)}>←</button>
            <button type="button" aria-label="Next perfume" onClick={() => step(1)}>→</button>
          </div>
          <span className="screen-reader" role="status">{perfume.name} selected</span>
        </div>

        <a className="hero-discover" href="#perfumes">
          <span className="discover-icon"><Crescent /></span>
          <span><small>Est. 2024</small>Discover the collection</span>
        </a>
        {ready && <div className="orbit-controls" aria-label="Bottle view">
          <button type="button" aria-label="Rotate the bottle left" onClick={() => controller.current?.rotate(-Math.PI / 4)}>←</button>
          <button type="button" aria-label="Reset bottle view" onClick={() => controller.current?.reset()}>↻</button>
          <button type="button" aria-label="Rotate the bottle right" onClick={() => controller.current?.rotate(Math.PI / 4)}>→</button>
        </div>}
      </div>
    </section>
  );
}
