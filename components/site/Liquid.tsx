"use client";

import { useEffect } from "react";

const FILLS = ".btn, .liquid";
const PULL = 0.28;
const MAX_PULL = 12;

const clamp = (value: number) => Math.max(-MAX_PULL, Math.min(MAX_PULL, value));
const find = (target: EventTarget | null, selector: string) => (target instanceof Element ? target.closest<HTMLElement>(selector) : null);

/**
 * Feeds the cursor to the button styles: where the liquid starts (and drains to),
 * and how far the button leans toward the pointer. One listener covers every
 * button on the page; without it the CSS still fills from the centre.
 */
export default function Liquid() {
  useEffect(() => {
    if (!matchMedia("(hover: hover) and (prefers-reduced-motion: no-preference)").matches) return;
    const controller = new AbortController();
    const options = { passive: true, signal: controller.signal };

    const aim = (event: PointerEvent) => {
      const button = find(event.target, FILLS);
      if (!button || button.contains(event.relatedTarget as Node | null)) return;
      const box = button.getBoundingClientRect();
      button.style.setProperty("--x", `${event.clientX - box.left}px`);
      button.style.setProperty("--y", `${event.clientY - box.top}px`);
      // Wide enough to reach the far corner from any entry point.
      button.style.setProperty("--d", `${2.8 * Math.hypot(box.width, box.height)}px`);
    };

    const pull = (event: PointerEvent) => {
      const button = find(event.target, `${FILLS}, .btn-quiet`);
      if (!button) return;
      const box = button.getBoundingClientRect();
      button.style.setProperty("--mx", `${clamp((event.clientX - box.left - box.width / 2) * PULL)}px`);
      button.style.setProperty("--my", `${clamp((event.clientY - box.top - box.height / 2) * PULL)}px`);
    };

    const release = (event: PointerEvent) => {
      const button = find(event.target, `${FILLS}, .btn-quiet`);
      if (!button || button.contains(event.relatedTarget as Node | null)) return;
      aim(event);
      button.style.removeProperty("--mx");
      button.style.removeProperty("--my");
    };

    document.addEventListener("pointerover", aim, options);
    document.addEventListener("pointermove", pull, options);
    document.addEventListener("pointerout", release, options);
    return () => controller.abort();
  }, []);

  return null;
}
