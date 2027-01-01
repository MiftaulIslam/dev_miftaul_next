import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";

import { cn } from "@/lib/cn";
import type { Heading } from "@/lib/site-content";

export type HeadingProps = Omit<Heading, "text" | "label"> & { label?: string; text?: React.ReactNode; as?: "h1" | "h2" };

/** Only page titles show the label: it puts the page's subject in the h1. Sections go straight to their title. */
export function SectionHeading({ label, line1, line2, text, as: Tag = "h2" }: HeadingProps) {
  return (
    <header className={Tag === "h2" ? "reveal max-w-2xl" : "max-w-3xl"}>
      <Tag className={Tag === "h1" ? "text-[clamp(2.4rem,6vw,4.25rem)] font-bold leading-[1.05] tracking-tight" : "text-[clamp(2rem,4.2vw,3rem)] font-bold leading-[1.08] tracking-tight"}>
        {Tag === "h1" ? <span className="mono mb-6 block font-normal leading-normal text-ink-3">{label}</span> : null}{" "}
        <span className="block">{line1}</span> {line2 ? <span className="block">{line2}</span> : null}
      </Tag>
      {text ? <div className="mt-5 max-w-xl text-lg leading-relaxed text-ink-2">{text}</div> : null}
    </header>
  );
}

export function Section({ id, children }: { id?: string; children: React.ReactNode }) {
  return (
    <section id={id} className="wrap py-14 md:py-24">
      {children}
    </section>
  );
}

export function Tags({ items }: { items: string[] }) {
  return (
    <ul className="flex flex-wrap gap-1.5">
      {items.map((item) => (
        <li key={item} className="tag">
          {item}
        </li>
      ))}
    </ul>
  );
}

export function Points({ items, render = (item) => item }: { items: string[]; render?: (item: string) => React.ReactNode }) {
  return (
    <ul className="space-y-3 text-[15px] leading-relaxed text-ink-2">
      {items.map((item, i) => (
        <li key={i} className="relative pl-4 before:absolute before:left-0 before:top-[0.65em] before:size-1 before:rounded-full before:bg-accent">
          {render(item)}
        </li>
      ))}
    </ul>
  );
}

/** The invitation that closes a homepage section. Each one picks up what the visitor just read. */
export function WorkTogether({ text }: { text: string }) {
  return (
    <div className="reveal mt-12 flex flex-col gap-4 rounded-2xl bg-accent/10 p-5 sm:flex-row sm:items-center sm:justify-between sm:px-8">
      <p className="text-lg font-semibold tracking-tight">{text}</p>
      <Link href="/contact" className="btn group shrink-0">
        Let&apos;s work together
        <ArrowRight className="size-[18px] transition-transform duration-300 group-hover:translate-x-1" aria-hidden />
      </Link>
    </div>
  );
}

/** The way from a homepage section to its full page. */
export function MoreLink({ href, about, className }: { href: string; about: string; className?: string }) {
  return (
    <Link href={href} className={cn("btn btn-more shrink-0", className)}>
      More <span className="sr-only">about {about}</span>
      <ArrowUpRight className="size-5 shrink-0" strokeWidth={2.25} aria-hidden />
    </Link>
  );
}
