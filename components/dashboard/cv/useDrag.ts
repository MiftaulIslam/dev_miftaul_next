"use client";

import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";

import type { Place } from "@/lib/resume/cv";

export type Dragged = { label: string; /** Set for a block already on the page. */ id?: string; /** Only for the page itself, never inside columns. */ rootOnly?: boolean };

const EDGE = 70;

/** Where the pointer would drop: read from the page itself, so scrolling and zoom need no bookkeeping. */
function placeAt(x: number, y: number, item: Dragged): Place | null {
  const under = document.elementsFromPoint(x, y);
  if (!under.some((element) => element.matches("[data-cv-canvas]"))) return null;
  const own = item.id ? document.querySelector(`[data-cv-block="${item.id}"]`) : null;
  const list =
    under.find((element) => element.matches("[data-cv-list]") && !own?.contains(element) && !(item.rootOnly && element.getAttribute("data-cv-list") !== "root")) ??
    document.querySelector('[data-cv-list="root"]');
  if (!list) return null;
  const blocks = [...list.querySelectorAll(":scope > [data-cv-block]")];
  const before = blocks.findIndex((block) => {
    const box = block.getBoundingClientRect();
    return y < box.top + box.height / 2;
  });
  return { container: list.getAttribute("data-cv-list")!, index: before < 0 ? blocks.length : before };
}

/**
 * Dragging for the CV canvas with a mouse, pen or finger. A mouse drags from anywhere on an
 * item; a finger needs the grip, so the rest still scrolls. Escape cancels.
 */
export function useDrag<T extends Dragged>(onDrop: (item: T, place: Place) => void) {
  const [item, setItem] = useState<T | null>(null);
  const [place, setPlace] = useState<Place | null>(null);
  const ghost = useRef<HTMLDivElement>(null);
  const stop = useRef<(() => void) | null>(null);
  // A drag ends with a click on whatever is under the pointer; that one is not a selection.
  const dragged = useRef(false);
  const drop = useRef(onDrop);
  useEffect(() => {
    drop.current = onDrop;
  });
  useEffect(() => () => stop.current?.(), []);

  const start = (event: ReactPointerEvent, next: T, grip = false) => {
    dragged.current = false;
    if (event.button !== 0 || (event.pointerType === "touch" && !grip)) return;
    // The innermost block takes it, not the columns around it.
    event.stopPropagation();
    const { clientX, clientY, pointerId } = event;
    let x = clientX;
    let y = clientY;
    let target: Place | null = null;
    let frame = 0;
    // Scrolling waits until the pointer has been away from the edges: on a phone the
    // components sit at the bottom, and every drag would start by scrolling.
    let armed = false;
    const scroller = document.querySelector("main")!;

    const tick = () => {
      const box = scroller.getBoundingClientRect();
      const over = y < box.top + EDGE ? y - box.top - EDGE : y > box.bottom - EDGE ? y - box.bottom + EDGE : 0;
      if (!over) armed = true;
      else if (armed) scroller.scrollTop += over / 5;
      const found = placeAt(x, y, next);
      if (found?.container !== target?.container || found?.index !== target?.index) {
        target = found;
        setPlace(found);
      }
      if (ghost.current) ghost.current.style.transform = `translate(${x + 12}px, ${y + 12}px)`;
      frame = requestAnimationFrame(tick);
    };
    const move = (e: PointerEvent) => {
      if (e.pointerId !== pointerId) return;
      x = e.clientX;
      y = e.clientY;
      if (frame || Math.hypot(x - clientX, y - clientY) < 6) return;
      dragged.current = true;
      document.body.style.userSelect = "none";
      getSelection()?.removeAllRanges();
      setItem(next);
      tick();
    };
    const end = (commit: boolean) => {
      cancelAnimationFrame(frame);
      removeEventListener("pointermove", move);
      removeEventListener("pointerup", up);
      removeEventListener("pointercancel", cancel);
      removeEventListener("keydown", key, true);
      document.body.style.userSelect = "";
      stop.current = null;
      setItem(null);
      setPlace(null);
      // Only that one click: Enter on a button also arrives as a click.
      setTimeout(() => (dragged.current = false), 50);
      if (commit && frame && target) drop.current(next, target);
    };
    const up = (e: PointerEvent) => e.pointerId === pointerId && end(true);
    const cancel = (e: PointerEvent) => e.pointerId === pointerId && end(false);
    const key = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      e.stopPropagation();
      end(false);
    };
    stop.current?.();
    stop.current = () => end(false);
    addEventListener("pointermove", move);
    addEventListener("pointerup", up);
    addEventListener("pointercancel", cancel);
    addEventListener("keydown", key, true);
  };

  return { item, place, ghost, start, wasDragged: () => dragged.current };
}
