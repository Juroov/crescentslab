"use client";

import { useEffect, useRef, useState } from "react";
import type { PointerEvent } from "react";
import { perfumes } from "../perfumes";
import { Icon } from "./ui-icon";
import { Packshot } from "./packshot";
import type { createBottleScene } from "./bottle-scene";

type Drag = { x: number; y: number; time: number; pointer: number; velocity: number };

export function Hero() {
  const [active, setActive] = useState(0);
  const [ready, setReady] = useState(false);
  const perfume = perfumes[active];
  const host = useRef<HTMLDivElement>(null);
  const controller = useRef<ReturnType<typeof createBottleScene> | null>(null);
  const drag = useRef<Drag | null>(null);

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

  useEffect(() => { if (ready) controller.current?.setPerfume(perfume); }, [perfume, ready]);

  function move(event: PointerEvent<HTMLDivElement>) {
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
  }

  function finishDrag(event: PointerEvent<HTMLDivElement>, momentum = false) {
    const state = drag.current;
    if (state?.pointer !== event.pointerId) return;
    drag.current = null;
    const velocity = momentum && event.timeStamp - state.time < 100 ? state.velocity : 0;
    controller.current?.endDrag(velocity);
  }

  return (
    <section className={`hero hero--${perfume.tone}`} aria-labelledby="hero-title">
      <div className="container hero-inner">
        <div className="hero-copy">
          <p className="eyebrow">Small-batch eau de parfum</p>
          <h1 className="hero-title" id="hero-title">Create scents <em>with love.</em></h1>
          <p className="hero-description">Blended with the care of a lab and the warmth of a gift.</p>
          <a className="button button--primary" href="#perfumes">Explore perfumes <Icon name="arrow" /></a>
        </div>

        <div className="hero-product">
          <figure className="showcase">
            <div className="showcase-fallback" data-hidden={ready} aria-hidden={ready}><Packshot perfume={perfume} eager /></div>
            <div ref={host} className="bottle-canvas" data-ready={ready} role="img"
              aria-label={`Interactive 3D model of the Crescents Lab ${perfume.name} bottle`} aria-hidden={!ready}
              onPointerMove={move} onPointerLeave={() => controller.current?.hover(0, 0)}
              onPointerDown={(event) => {
                if (!ready || event.button !== 0 || drag.current) return;
                drag.current = { x: event.clientX, y: event.clientY, time: event.timeStamp, pointer: event.pointerId, velocity: 0 };
                controller.current?.beginDrag();
                event.currentTarget.setPointerCapture(event.pointerId);
              }}
              onPointerUp={(event) => finishDrag(event, true)} onPointerCancel={(event) => finishDrag(event)}
              onLostPointerCapture={(event) => finishDrag(event)} />
            <figcaption className="showcase-caption"><strong>{perfume.name}</strong><span>Eau de parfum · {perfume.size}</span></figcaption>
            <div className="orbit-slot">
              {ready && <div className="orbit-controls" role="group" aria-label="Bottle view">
                <button type="button" aria-label="Rotate bottle left" title="Rotate left" onClick={() => controller.current?.rotate(-Math.PI / 4)}><Icon name="left" /></button>
                <button type="button" aria-label="Reset bottle view" title="Reset view" onClick={() => controller.current?.reset()}><Icon name="reset" /></button>
                <button type="button" aria-label="Rotate bottle right" title="Rotate right" onClick={() => controller.current?.rotate(Math.PI / 4)}><Icon name="right" /></button>
              </div>}
            </div>
          </figure>
          <div className="scent-selector">
            <div className="scent-options" role="group" aria-label="Featured perfumes">
              {perfumes.map((entry, index) => (
                <button key={entry.id} className="scent-option" type="button" aria-pressed={active === index} onClick={() => setActive(index)}>{entry.name}</button>
              ))}
            </div>
            <span className="screen-reader" role="status">{perfume.name} selected</span>
            <span className="showcase-hint" data-ready={ready}>Drag to rotate</span>
          </div>
        </div>
      </div>
    </section>
  );
}
