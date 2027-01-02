"use client";

import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from "react";
import { Copy, GripVertical, Trash2 } from "lucide-react";

import { blockName } from "@/components/dashboard/cv/library";
import type { Dragged } from "@/components/dashboard/cv/useDrag";
import CvDocument, { fontHref, pageSize, type Frames } from "@/components/resume/CvDocument";
import { cn } from "@/lib/cn";
import type { CvBlock, CvData, CvRole, Place } from "@/lib/resume/cv";

type Props = {
  cv: CvData;
  roles: CvRole[];
  selected: string | null;
  dragging: Dragged | null;
  place: Place | null;
  onGrab: (event: PointerEvent, item: Dragged, grip?: boolean) => void;
  /** null clears the selection. Returns nothing when the click only ended a drag. */
  onSelect: (id: string | null) => void;
  onStep: (id: string, delta: -1 | 1) => void;
  onCopy: (id: string) => void;
  onRemove: (id: string) => void;
};

/** What shows in place of a block that would draw nothing. */
const EMPTY: Partial<Record<CvBlock["type"], string>> = { image: "Picture: add one in the Edit tab", pagebreak: "Page break", spacer: "", divider: "" };

const Line = ({ at }: { at: "top" | "bottom" }) => (
  <span aria-hidden data-cv-line className={cn("pointer-events-none absolute inset-x-0 z-20 h-1 rounded-full bg-[#2563eb]", at === "top" ? "-top-0.5" : "-bottom-0.5")} />
);

/**
 * Where each page after the first starts. Jobs, projects and the like are never cut in two
 * in the PDF, and a heading stays with what follows it, so a page can end early.
 */
function pageStarts(paper: HTMLElement, { width, y, page }: { width: number; y: number; page: number }): number[] {
  const box = paper.getBoundingClientRect();
  const scale = box.width / width;
  const at = (element: Element) => {
    const rect = element.getBoundingClientRect();
    return { top: (rect.top - box.top) / scale, bottom: (rect.bottom - box.top) / scale };
  };
  const whole = [...paper.querySelectorAll(".cv-section > *, .cv-section li, .cv-section .cv-entry, .cv-section .cv-record, .cv-section .cv-school")]
    .filter((element) => element.tagName === "LI" || getComputedStyle(element).breakInside === "avoid")
    .map((element) => {
      const before = element.previousElementSibling;
      return { top: at(before?.tagName === "H2" ? before : element).top, bottom: at(element).bottom };
    });
  const breaks = [...paper.querySelectorAll(".cv-break")].map((element) => at(element).bottom);
  const end = paper.scrollHeight - y;
  const starts: number[] = [];
  let start = y;
  while (starts.length < 20) {
    const from = start;
    const forced = breaks.find((top) => top > from + 1 && top <= from + page);
    let next = forced ?? from + page;
    if (forced === undefined) {
      if (next >= end) break;
      const limit = next;
      const cut = whole.filter((item) => item.top < limit && item.bottom > limit + 1 && item.top > from + 1);
      next = Math.min(next, ...cut.map((item) => item.top));
    }
    starts.push(next);
    start = next;
  }
  return starts;
}

/** The page at its printed size, scaled to fit, with every block selectable and draggable. */
export default function CvCanvas({ cv, roles, selected, dragging, place, onGrab, onSelect, onStep, onCopy, onRemove }: Props) {
  const outer = useRef<HTMLDivElement>(null);
  const paper = useRef<HTMLDivElement>(null);
  // A block that changes column is a new element; the keyboard stays on its grip.
  const keepFocus = useRef(false);
  const [room, setRoom] = useState(0);
  const [height, setHeight] = useState(0);
  const [starts, setStarts] = useState<number[]>([]);
  const { px } = pageSize(cv.style);
  const scale = room ? Math.min(1, room / px.width) : 1;
  const font = fontHref(cv.style);

  useEffect(() => {
    const observer = new ResizeObserver(() => {
      setRoom(outer.current?.clientWidth ?? 0);
      setHeight(paper.current?.offsetHeight ?? 0);
    });
    observer.observe(outer.current!);
    observer.observe(paper.current!);
    return () => observer.disconnect();
  }, []);

  const { width: paperWidth, y: marginY, page } = px;
  useEffect(() => {
    const frame = requestAnimationFrame(() => setStarts(pageStarts(paper.current!, { width: paperWidth, y: marginY, page })));
    return () => cancelAnimationFrame(frame);
  }, [cv, roles, height, paperWidth, marginY, page]);

  const tool = "grid size-9 place-items-center rounded-md text-white hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-white";

  const frames: Frames = {
    block: (block, at, count, content) => {
      const active = selected === block.id;
      const name = blockName(block);
      const here = place?.container === at.container;
      return (
        <div
          data-cv-block={block.id}
          onPointerDown={(event) => onGrab(event, { id: block.id, label: name, rootOnly: block.type === "columns" })}
          onClick={(event) => {
            // Links on the page are content here, not navigation.
            event.preventDefault();
            event.stopPropagation();
            onSelect(block.id);
          }}
          onDragStart={(event) => event.preventDefault()}
          className={cn(
            "relative flow-root cursor-grab rounded-sm outline-offset-1 outline-[#2563eb] transition-opacity",
            active ? "outline-2" : "hover:outline-1 hover:outline-dashed",
            dragging?.id === block.id && "opacity-35",
          )}
        >
          {here && place.index === at.index ? <Line at="top" /> : null}
          {here && place.index === count && at.index === count - 1 ? <Line at="bottom" /> : null}
          {active && !dragging ? (
            // Scaled back up, so the buttons stay a usable size on a small canvas.
            <div
              className="absolute right-0 top-0 z-30 flex origin-bottom-right items-center rounded-lg bg-[#1d4ed8] shadow-lg"
              style={{ transform: `translateY(calc(-100% - 6px)) scale(${1 / scale})`, fontFamily: "system-ui" }}
              onClick={(event) => event.stopPropagation()}
            >
              <button
                type="button"
                ref={(grip) => {
                  if (!grip || !keepFocus.current) return;
                  keepFocus.current = false;
                  grip.focus();
                }}
                aria-label={`Move ${name}. Drag, or use the arrow keys.`}
                title="Drag to move, or use the arrow keys"
                onPointerDown={(event) => onGrab(event, { id: block.id, label: name, rootOnly: block.type === "columns" }, true)}
                onKeyDown={(event) => {
                  if (event.key !== "ArrowUp" && event.key !== "ArrowDown") return;
                  event.preventDefault();
                  keepFocus.current = true;
                  onStep(block.id, event.key === "ArrowUp" ? -1 : 1);
                }}
                className={cn(tool, "touch-none cursor-grab")}
              >
                <GripVertical className="size-4" aria-hidden />
              </button>
              <button type="button" aria-label={`Duplicate ${name}`} title="Duplicate" onPointerDown={(e) => e.stopPropagation()} onClick={() => onCopy(block.id)} className={tool}>
                <Copy className="size-4" aria-hidden />
              </button>
              <button type="button" aria-label={`Delete ${name}`} title="Delete" onPointerDown={(e) => e.stopPropagation()} onClick={() => onRemove(block.id)} className={tool}>
                <Trash2 className="size-4" aria-hidden />
              </button>
            </div>
          ) : null}
          {block.type in EMPTY && !(block.type === "image" && block.image) ? (
            <div className={cn("relative grid place-items-center", block.type !== "divider" && "min-h-4 border border-dashed border-slate-300")}>
              {EMPTY[block.type] ? <span className="px-3 py-1 text-[13px] text-slate-500">{EMPTY[block.type]}</span> : null}
              <div className="w-full">{content}</div>
            </div>
          ) : (
            content
          )}
        </div>
      );
    },
    list: (container, count, children: ReactNode) => (
      <div data-cv-list={container} className={container === "root" ? "min-h-40" : "h-full min-h-16"}>
        {children}
        {count ? null : (
          <p className={cn("grid min-h-16 place-items-center rounded border-2 border-dashed text-center text-sm", place?.container === container ? "border-[#2563eb] bg-blue-50 text-[#1d4ed8]" : "border-slate-300 text-slate-500")}>
            Drop a component here
          </p>
        )}
      </div>
    ),
  };

  return (
    <div ref={outer} data-cv-canvas className="min-w-0" onClick={() => onSelect(null)}>
      {/* No precedence: with it React holds back every change until the font has loaded. */}
      {font ? <link rel="stylesheet" href={font} /> : null}
      <div style={{ height: height * scale }} className="mx-auto">
        <div
          ref={paper}
          className="relative origin-top-left bg-white shadow-[0_12px_40px_rgb(0_0_0/0.28)]"
          style={{ width: px.width, minHeight: px.page + 2 * px.y, padding: `${px.y}px ${px.x}px`, transform: `scale(${scale})`, marginLeft: Math.max(0, (room - px.width) / 2), colorScheme: "light" }}
        >
          <CvDocument cv={cv} roles={roles} frames={frames} />
          {starts.map((top, i) => (
            <div key={i} aria-hidden className="pointer-events-none absolute inset-x-0 border-t-2 border-dashed border-rose-400/70" style={{ top }}>
              <span className="absolute right-2 top-1 text-xs text-rose-600">Page {i + 2}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
