function wrap(value: number, length: number) {
  return ((value % length) + length) % length;
}

export function mountCollectionLoop(track: HTMLUListElement, count: number) {
  let stride = 0;
  let cycle = 0;
  let width = 0;
  let index = 0;
  let destination: number | undefined;
  let settleTimer: number | undefined;
  let suppressClick = false;
  let drag: {
    pointer: number;
    startX: number;
    startScroll: number;
    lastX: number;
    lastTime: number;
    speed: number;
    moved: boolean;
  } | undefined;

  const jump = (left: number) => track.scrollTo({ left, behavior: "instant" });

  // The middle copy is the accessible list. Each outer copy matches its pixels at the seam.
  function measure() {
    width = track.clientWidth;
    const first = track.children[0].getBoundingClientRect().left;
    const nextStride = track.children[1].getBoundingClientRect().left - first;
    if (nextStride <= 0 || Math.abs(nextStride - stride) < .01) return;
    stride = nextStride;
    cycle = track.children[count].getBoundingClientRect().left - first;
    destination = undefined;
    jump(cycle + index * stride);
  }

  function settle() {
    if (!cycle || drag || width !== track.clientWidth) return;
    window.clearTimeout(settleTimer);
    destination = undefined;
    const slot = Math.round((track.scrollLeft - cycle) / stride);
    index = wrap(slot, count);
    if (slot < 0 || slot >= count) {
      jump(cycle + index * stride);
    }
  }

  function onScroll() {
    if (!cycle || width !== track.clientWidth) return;
    index = wrap(Math.round((track.scrollLeft - cycle) / stride), count);
    window.clearTimeout(settleTimer);
    settleTimer = window.setTimeout(settle, 150);
  }

  function startDrag(event: PointerEvent) {
    if (event.pointerType !== "mouse" || event.button !== 0) return;
    destination = undefined;
    suppressClick = false;
    drag = {
      pointer: event.pointerId, startX: event.clientX, startScroll: track.scrollLeft,
      lastX: event.clientX, lastTime: event.timeStamp, speed: 0, moved: false,
    };
  }

  function moveDrag(event: PointerEvent) {
    if (!drag || event.pointerId !== drag.pointer || !cycle) return;
    if ((event.buttons & 1) === 0) {
      endDrag(event);
      return;
    }
    const distance = drag.startX - event.clientX;
    if (!drag.moved) {
      if (Math.abs(distance) < 5) return;
      drag.moved = true;
      drag.startScroll = track.scrollLeft;
      track.setAttribute("data-dragging", "");
    }
    event.preventDefault();
    drag.speed = (drag.lastX - event.clientX) / Math.max(8, event.timeStamp - drag.lastTime);
    drag.lastX = event.clientX;
    drag.lastTime = event.timeStamp;
    jump(cycle + wrap(drag.startScroll + distance - cycle, cycle));
  }

  function endDrag(event: PointerEvent) {
    if (!drag || event.pointerId !== drag.pointer) return;
    const release = drag;
    drag = undefined;
    if (!release.moved) {
      window.clearTimeout(settleTimer);
      settleTimer = window.setTimeout(settle, 150);
      return;
    }
    suppressClick = true;
    const motion = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const flick = event.type === "pointerup" && event.timeStamp - release.lastTime < 90 && !motion
      ? Math.max(-stride, Math.min(stride, release.speed * 125)) : 0;
    const target = cycle + Math.round((track.scrollLeft + flick - cycle) / stride) * stride;
    track.removeAttribute("data-dragging");
    track.scrollTo({ left: target, behavior: motion ? "instant" : "smooth" });
    window.clearTimeout(settleTimer);
    settleTimer = window.setTimeout(settle, 150);
  }

  function preventNativeDrag(event: DragEvent) {
    event.preventDefault();
  }

  function preventDragClick(event: MouseEvent) {
    if (!suppressClick || event.detail === 0) return;
    suppressClick = false;
    event.preventDefault();
    event.stopPropagation();
  }

  track.setAttribute("data-loop", "");
  measure();
  const resize = new ResizeObserver(measure);
  resize.observe(track);
  track.addEventListener("scroll", onScroll, { passive: true });
  track.addEventListener("scrollend", settle);
  track.addEventListener("pointerdown", startDrag);
  track.addEventListener("dragstart", preventNativeDrag);
  track.addEventListener("click", preventDragClick, true);
  window.addEventListener("pointermove", moveDrag);
  window.addEventListener("pointerup", endDrag);
  window.addEventListener("pointercancel", endDrag);

  return {
    step(direction: -1 | 1, instant = false) {
      if (!cycle || drag?.moved) return;
      const from = destination ?? track.scrollLeft;
      destination = Math.round((from - cycle) / stride + direction) * stride + cycle;
      track.scrollTo({ left: destination, behavior: instant ? "instant" : "auto" });
    },
    dispose() {
      window.clearTimeout(settleTimer);
      resize.disconnect();
      track.removeAttribute("data-dragging");
      track.removeAttribute("data-loop");
      track.removeEventListener("scroll", onScroll);
      track.removeEventListener("scrollend", settle);
      track.removeEventListener("pointerdown", startDrag);
      track.removeEventListener("dragstart", preventNativeDrag);
      track.removeEventListener("click", preventDragClick, true);
      window.removeEventListener("pointermove", moveDrag);
      window.removeEventListener("pointerup", endDrag);
      window.removeEventListener("pointercancel", endDrag);
    },
  };
}
