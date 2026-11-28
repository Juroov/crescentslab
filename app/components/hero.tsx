"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { PointerEvent } from "react";
import { featuredPerfumes as perfumes, notePositions } from "../featured-perfumes";
import { Icon } from "./ui-icon";
import { Packshot } from "./packshot";
import { ScentTrace } from "./scent-trace";
import { MotionWords } from "./text-motion";
import type { createBottleScene } from "./bottle-scene";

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
    let inView = false;
    let loading = false;
    let deferred: number | undefined;
    let instance: ReturnType<typeof createBottleScene> | undefined;
    const supportsIdle = typeof window.requestIdleCallback === "function";
    const fallback = () => { if (alive) setReady(false); };
    const restore = () => { if (alive && instance) setReady(true); };

    const cancelDeferred = () => {
      if (deferred === undefined) return;
      if (supportsIdle) window.cancelIdleCallback(deferred);
      else window.clearTimeout(deferred);
      deferred = undefined;
    };
    const initialize = () => {
      deferred = undefined;
      if (!alive || !inView) return;
      loading = true;
      void import("./bottle-scene").then(({ createBottleScene: create }) => {
        loading = false;
        if (!alive || !inView) return;
        instance = create(element, perfumes[0]);
        controller.current = instance;
        setReady(true);
        visibility.disconnect();
      }).catch(() => {
        visibility.disconnect();
        fallback();
      });
    };
    const visibility = new IntersectionObserver(([entry]) => {
      inView = entry.intersectionRatio >= .12;
      if (!inView) {
        cancelDeferred();
        return;
      }
      if (loading || instance || deferred !== undefined) return;
      deferred = supportsIdle
        ? window.requestIdleCallback(initialize, { timeout: 500 })
        : window.setTimeout(initialize, 0);
    }, { threshold: .12 });

    element.addEventListener("webglcontextlost", fallback, true);
    element.addEventListener("webglcontextrestored", restore, true);
    visibility.observe(element);
    return () => {
      alive = false;
      visibility.disconnect();
      cancelDeferred();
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

  useLayoutEffect(() => { if (ready) controller.current?.setPerfume(perfume); }, [perfume, ready]);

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
        <h1 className="hero-title" id="hero-title" aria-label="Create scents with love." data-text-motion="entrance">
          <span className="hero-title-main"><MotionWords text="Create" /><br />{" "}<MotionWords text="scents" start={1} /></span>
          <em className="hero-signature"><MotionWords text="with" start={2} /><br />{" "}<MotionWords text="love." start={3} /></em>
        </h1>
        <div className="hero-copy">
          <p className="hero-description">Small-batch eau de parfum, blended with the care of a lab and the warmth of a gift.</p>
          <Link className="button button--primary hero-shop" href="/perfumes">Explore perfumes <Icon name="arrow" /></Link>
        </div>

        <div className="showcase">
          <ScentTrace />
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
          {notePositions.map((position, positionIndex) => (
            <div className={`ingredient ingredient--${position}`} key={position}>
              <figure className="ingredient-drift">
                {perfumes.map(({ id, ingredients }) => {
                  const artwork = ingredients[positionIndex];
                  return (
                    <div key={id} className="ingredient-art" data-active={id === perfume.id}>
                      <Image src={artwork.src} alt="" width={512} height={512} loading="eager" unoptimized />
                    </div>
                  );
                })}
                <figcaption className="ingredient-caption">{perfume.ingredients[positionIndex].note}</figcaption>
              </figure>
            </div>
          ))}
        </div>

        <div className="scent-selector" role="group" aria-labelledby="featured-perfumes-title">
          <div className="scent-selector-top">
            <span id="featured-perfumes-title">Featured perfumes</span>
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
          <span className="screen-reader" role="status">
            {perfume.name} selected. Illustrated notes: {perfume.ingredients.map(({ note }) => note).join(", ")}.
          </span>
        </div>

        <a className="hero-discover" href="#perfumes">
          <span className="discover-icon"><Icon name="down" /></span>
          <span>Start the tour</span>
        </a>

        <div className="scent-controls" role="group" aria-label="Browse featured perfumes">
          <button type="button" aria-label="Previous perfume" onClick={() => stepPerfume(-1)}><Icon name="left" /></button>
          <span className="scent-index" aria-hidden="true">{String(active + 1).padStart(2, "0")} / {String(perfumes.length).padStart(2, "0")}</span>
          <button type="button" aria-label="Next perfume" onClick={() => stepPerfume(1)}><Icon name="right" /></button>
        </div>
      </div>
    </section>
  );
}
