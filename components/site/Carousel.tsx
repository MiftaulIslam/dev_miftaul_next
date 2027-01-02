"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, Maximize2, Pause, Play, X, ZoomIn, ZoomOut } from "lucide-react";

import { cn } from "@/lib/cn";

type Slide = { image: string; caption: string; focus?: string };

const SECONDS = 5;

/** Project pictures: arrows, swipe, thumbnails, and a change every few seconds until the reader takes over.
 * A click opens the picture full screen: a dialog on a computer, a sheet from the bottom on a phone. */
export default function Carousel({ name, slides, preload }: { name: string; slides: Slide[]; preload: boolean }) {
  const [index, setIndex] = useState(0);
  // The furthest picture needed so far, so the rest are not downloaded up front.
  const [reach, setReach] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [held, setHeld] = useState(false);
  const [touch, setTouch] = useState({ x: 0, y: 0 });
  const box = useRef<HTMLDialogElement>(null);
  // Also true while the sheet slides out, so the picture does not vanish first.
  const [opened, setOpened] = useState(false);
  const [full, setFull] = useState(false);
  const [zoom, setZoom] = useState(false);
  const many = slides.length > 1;

  const show = (next: number) => {
    const target = (next + slides.length) % slides.length;
    setIndex(target);
    setZoom(false);
    setReach((current) => Math.max(current, target + 1));
  };

  useEffect(() => {
    if (!many || !playing || held || full || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setTimeout(() => {
      setIndex((index + 1) % slides.length);
      setReach((current) => Math.max(current, index + 2));
    }, SECONDS * 1000);
    return () => clearTimeout(timer);
  }, [many, playing, held, full, index, slides.length]);

  const swipe = {
    onTouchStart: (event: React.TouchEvent) => setTouch({ x: event.touches[0].clientX, y: event.touches[0].clientY }),
    onTouchEnd: (event: React.TouchEvent) => {
      const moved = event.changedTouches[0].clientX - touch.x;
      if (many && Math.abs(moved) > 40) show(index + (moved < 0 ? 1 : -1));
    },
  };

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
        {...swipe}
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
        <button
          type="button"
          aria-label="Open this picture full screen"
          aria-haspopup="dialog"
          onClick={() => {
            setOpened(true);
            setFull(true);
            setZoom(false);
            box.current?.showModal();
          }}
          className="group/open absolute inset-0 cursor-zoom-in rounded-xl focus-visible:-outline-offset-4"
        >
          <span aria-hidden className="absolute bottom-3 right-3 grid size-9 place-items-center rounded-full border border-line bg-page/85 text-ink backdrop-blur transition-colors group-hover/open:bg-accent group-hover/open:text-page">
            <Maximize2 className="size-4" />
          </span>
        </button>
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

      <dialog
        ref={box}
        aria-label={`${name} pictures, full screen`}
        className="lightbox"
        onClick={(event) => event.target === event.currentTarget && event.currentTarget.close()}
        onClose={() => setFull(false)}
        onTransitionEnd={(event) => event.target === event.currentTarget && !event.currentTarget.open && setOpened(false)}
      >
        {opened ? (
          <div
            className="flex h-full flex-col"
            onTouchStart={swipe.onTouchStart}
            onTouchEnd={(event) => {
              if (zoom) return;
              // Down closes the sheet, sideways changes the picture.
              const down = event.changedTouches[0].clientY - touch.y;
              if (down > 80 && down > Math.abs(event.changedTouches[0].clientX - touch.x)) box.current?.close();
              else swipe.onTouchEnd(event);
            }}
          >
            <span aria-hidden className="mx-auto mt-2.5 h-1 w-10 rounded-full bg-ink-3/50 md:hidden" />
            <div className="flex items-center gap-1 py-1 pl-5 pr-2 md:py-3 md:pr-4">
              <p className="mr-auto text-sm font-semibold tabular-nums text-ink-2">{index + 1} / {slides.length}</p>
              <button
                type="button"
                aria-label={zoom ? "Zoom out" : "Zoom in"}
                onClick={() => setZoom(!zoom)}
                className="grid size-11 place-items-center rounded-xl text-ink transition-colors hover:bg-accent/12 hover:text-accent md:hidden"
              >
                {zoom ? <ZoomOut className="size-5" aria-hidden /> : <ZoomIn className="size-5" aria-hidden />}
              </button>
              <button
                type="button"
                aria-label="Close picture"
                onClick={() => box.current?.close()}
                className="grid size-11 place-items-center rounded-xl text-ink transition-colors hover:bg-accent/12 hover:text-accent"
              >
                <X className="size-5" aria-hidden />
              </button>
            </div>
            <div className="relative md:min-h-0 md:flex-1">
              <div className={cn("overscroll-contain md:h-full", zoom ? "h-[62dvh] overflow-x-auto" : "aspect-[1.6] md:aspect-auto")}>
                <div className={cn("relative h-full", zoom && "w-[calc(62dvh*1.6)] md:w-auto")}>
                  <Image
                    key={slides[index].image}
                    src={slides[index].image}
                    alt={slides[index].caption || `${name} screenshot`}
                    fill
                    sizes="(min-width: 768px) 100vw, 250vw"
                    className="object-contain md:px-20"
                  />
                </div>
              </div>
              {many ? (
                <>
                  <button type="button" aria-label="Previous picture, full screen" onClick={() => show(index - 1)} className={cn(arrow, "left-5 max-md:hidden")}>
                    <ChevronLeft className="size-5" aria-hidden />
                  </button>
                  <button type="button" aria-label="Next picture, full screen" onClick={() => show(index + 1)} className={cn(arrow, "right-5 max-md:hidden")}>
                    <ChevronRight className="size-5" aria-hidden />
                  </button>
                </>
              ) : null}
            </div>
            <div className="flex items-center gap-2 px-3 pb-[calc(1rem+env(safe-area-inset-bottom))] pt-3 md:justify-center md:pb-5">
              {many ? (
                <button type="button" aria-label="Previous picture, full screen" onClick={() => show(index - 1)} className="grid size-11 shrink-0 place-items-center rounded-full border border-line md:hidden">
                  <ChevronLeft className="size-5" aria-hidden />
                </button>
              ) : null}
              <p aria-live="polite" className="grow text-center text-sm leading-relaxed text-ink-2 md:grow-0 md:text-base">{slides[index].caption}</p>
              {many ? (
                <button type="button" aria-label="Next picture, full screen" onClick={() => show(index + 1)} className="grid size-11 shrink-0 place-items-center rounded-full border border-line md:hidden">
                  <ChevronRight className="size-5" aria-hidden />
                </button>
              ) : null}
            </div>
          </div>
        ) : null}
      </dialog>
    </div>
  );
}
