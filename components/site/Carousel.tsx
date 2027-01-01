"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";

import { cn } from "@/lib/cn";

type Slide = { image: string; caption: string; focus?: string };

const SECONDS = 5;

/** Project pictures: arrows, swipe, thumbnails, and a change every few seconds until the reader takes over. */
export default function Carousel({ name, slides, preload }: { name: string; slides: Slide[]; preload: boolean }) {
  const [index, setIndex] = useState(0);
  // The furthest picture needed so far, so the rest are not downloaded up front.
  const [reach, setReach] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [held, setHeld] = useState(false);
  const [touch, setTouch] = useState(0);
  const many = slides.length > 1;

  const show = (next: number) => {
    const target = (next + slides.length) % slides.length;
    setIndex(target);
    setReach((current) => Math.max(current, target + 1));
  };

  useEffect(() => {
    if (!many || !playing || held || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setTimeout(() => {
      setIndex((index + 1) % slides.length);
      setReach((current) => Math.max(current, index + 2));
    }, SECONDS * 1000);
    return () => clearTimeout(timer);
  }, [many, playing, held, index, slides.length]);

  const arrow = "absolute top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded-full border border-line bg-page/85 text-ink backdrop-blur transition-colors hover:bg-accent hover:text-page";

  return (
    <div
      role="group"
      aria-roledescription="carousel"
      aria-label={`${name} pictures`}
      onMouseEnter={() => setHeld(true)}
      onMouseLeave={() => setHeld(false)}
      onFocus={() => setHeld(true)}
      onBlur={() => setHeld(false)}
      onKeyDown={(event) => {
        if (many && event.key === "ArrowLeft") show(index - 1);
        if (many && event.key === "ArrowRight") show(index + 1);
      }}
    >
      <div
        className="relative aspect-[1.7] touch-pan-y overflow-hidden rounded-xl border border-line bg-card"
        onTouchStart={(event) => setTouch(event.touches[0].clientX)}
        onTouchEnd={(event) => {
          const moved = event.changedTouches[0].clientX - touch;
          if (many && Math.abs(moved) > 40) show(index + (moved < 0 ? 1 : -1));
        }}
      >
        {slides.slice(0, reach + 1).map((slide, i) => (
          <Image
            key={slide.image}
            src={slide.image}
            alt={slide.caption || `${name} screenshot`}
            aria-hidden={i !== index}
            fill
            loading={preload && i === 0 ? "eager" : "lazy"}
            fetchPriority={preload && i === 0 ? "high" : "auto"}
            sizes="(min-width: 1024px) 984px, 100vw"
            className={cn("object-cover transition-opacity duration-500", i === index ? "opacity-100" : "opacity-0")}
            style={{ objectPosition: slide.focus ?? "50% 0%" }}
          />
        ))}
        {many ? (
          <>
            <button type="button" aria-label="Previous picture" onClick={() => show(index - 1)} className={cn(arrow, "left-3")}>
              <ChevronLeft className="size-5" aria-hidden />
            </button>
            <button type="button" aria-label="Next picture" onClick={() => show(index + 1)} className={cn(arrow, "right-3")}>
              <ChevronRight className="size-5" aria-hidden />
            </button>
          </>
        ) : null}
      </div>

      {many ? (
        <div className="mt-3 flex items-center justify-center gap-1.5 sm:gap-2">
          {slides.map((slide, i) => (
            <button
              key={slide.image}
              type="button"
              aria-label={`Picture ${i + 1} of ${slides.length}`}
              aria-current={i === index}
              onClick={() => show(i)}
              className={cn(
                "grid min-h-11 min-w-0 max-w-16 flex-1 items-center transition-opacity",
                i === index ? "" : "opacity-55 hover:opacity-100",
              )}
            >
              <span className={cn("relative block aspect-[1.6] overflow-hidden rounded-md border-2", i === index ? "border-accent" : "border-transparent")}>
                <Image src={slide.image} alt="" fill sizes="64px" className="object-cover object-top" />
              </span>
            </button>
          ))}
          <button
            type="button"
            aria-label={playing ? "Stop changing pictures" : "Change pictures automatically"}
            onClick={() => setPlaying(!playing)}
            className="grid size-11 shrink-0 place-items-center rounded-full text-ink-3 transition-colors hover:text-accent motion-reduce:hidden"
          >
            {playing ? <Pause className="size-4" aria-hidden /> : <Play className="size-4" aria-hidden />}
          </button>
        </div>
      ) : null}
      {/* Two lines are kept free, so the text below does not jump when the caption changes. */}
      <p aria-live={playing ? "off" : "polite"} className={cn("mt-2 text-center text-sm leading-relaxed text-ink-3", many && "min-h-[2lh]")}>
        {slides[index].caption}
      </p>
    </div>
  );
}
