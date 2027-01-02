"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, ArrowUp, FileText, Menu } from "lucide-react";

import { ICONS } from "@/components/site/icons";
import ThemeToggle from "@/components/site/ThemeToggle";
import { cn } from "@/lib/cn";
import type { NavPage } from "@/lib/site-pages";

const RESUME: NavPage = { href: "/resume", label: "Resume", icon: "file" };

/**
 * At the top of a page the menu is a navbar. Once the visitor scrolls, the
 * navbar leaves with the page and the same links come back as a bottom dock.
 * Links go to the homepage sections; each section has a button to its full page.
 */
export default function Nav({ logo, name, title, pages }: { logo: string; name: string; title: string; pages: NavPage[] }) {
  const pathname = usePathname();
  const [docked, setDocked] = useState(false);
  const top = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setDocked(!entry.isIntersecting));
    if (top.current) observer.observe(top.current);
    return () => observer.disconnect();
  }, []);

  // On the homepage: the section crossing the middle of the screen.
  const [section, setSection] = useState("home");
  useEffect(() => {
    if (pathname !== "/") return;
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((entry) => entry.isIntersecting && setSection(entry.target.id)),
      { rootMargin: "-45% 0px -54% 0px" },
    );
    pages.forEach((page) => {
      const node = page.section && document.getElementById(page.section);
      if (node) observer.observe(node);
    });
    return () => observer.disconnect();
  }, [pathname, pages]);

  const everyPage = [...pages, RESUME];
  const isActive = (page: NavPage) =>
    pathname === "/" ? page.section === section : pathname === page.href || pathname.startsWith(`${page.href}/`);

  const links = (className: string, activeClass: string, withIcon: boolean, items = pages) =>
    items.map((page, i) => {
      const { label, section: target } = page;
      const href = target ? `/#${target}` : page.href;
      const active = isActive(page);
      const Icon = ICONS[page.icon];
      return (
        <Link
          key={href}
          href={href}
          aria-current={active ? (pathname === "/" ? "true" : "page") : undefined}
          onClick={() => document.getElementById("site-menu")?.hidePopover()}
          style={{ ["--i" as string]: i }}
          className={cn("nav-item", className, active ? activeClass : "text-ink-2 hover:text-ink")}
        >
          {withIcon ? <Icon className="size-[18px]" strokeWidth={1.5} aria-hidden /> : null}
          {label}
        </Link>
      );
    });

  const tab = "relative flex flex-col items-center justify-center gap-1 text-[11px]";
  const tabActive = "text-accent before:absolute before:inset-x-3 before:top-0 before:h-0.5 before:bg-accent";
  const square = "grid size-11 place-items-center rounded-lg border border-line text-ink hover:text-accent";

  return (
    <>
      <div ref={top} aria-hidden className="absolute top-0 h-6 w-px" />

      <header className="wrap absolute inset-x-0 top-3 z-40 max-sm:px-3">
        <div className="flex h-16 items-center justify-between gap-2 rounded-2xl border border-line bg-card/85 px-2.5 shadow-[0_8px_30px_rgb(8_12_18/0.08)] backdrop-blur-xl">
          <Link href="/" className="group flex min-w-0 items-center gap-2.5 sm:gap-3">
            {logo ? (
              // White in both themes: the mark is half black.
              <span className="grid size-11 shrink-0 place-items-center rounded-xl border border-line bg-white p-2 transition-transform duration-300 motion-safe:group-hover:-rotate-6 motion-safe:group-hover:scale-105">
                <Image src={logo} alt="" width={56} height={56} className="size-full object-contain" />
              </span>
            ) : null}
            <span className="min-w-0">
              <span className="block truncate text-[15px] max-[359px]:text-[13px] font-bold leading-tight tracking-tight sm:text-[17px]">{name}</span>
              <span className="block whitespace-nowrap text-xs font-medium text-ink-2 max-sm:hidden lg:max-xl:hidden">{title}</span>
            </span>
          </Link>
          <nav aria-label="Main" data-shown={!docked} inert={docked} className="nav-group nav-slide relative hidden items-center [--from:1.25rem] lg:flex">
            {/* On a narrow computer screen the logo is the way home. */}
            {links("rounded-lg px-2.5 py-2.5 text-[15px] font-medium xl:px-3.5 lg:max-xl:first:hidden", "text-accent", false)}
          </nav>
          <div className="flex items-center gap-2">
            <Link href={RESUME.href} className="btn min-h-11 gap-2 px-3 sm:px-4">
              <FileText className="size-[18px]" strokeWidth={1.75} aria-hidden />
              <span className="max-sm:sr-only">{RESUME.label}</span>
            </Link>
            <ThemeToggle className={square} />
            <button type="button" popoverTarget="site-menu" aria-label="Open menu" className={cn(square, "lg:hidden")}>
              <Menu className="size-[18px]" aria-hidden />
            </button>
          </div>
        </div>
      </header>

      <div className="pointer-events-none fixed inset-x-0 bottom-5 z-50 hidden justify-center lg:flex">
        <nav
          aria-label="Dock"
          data-shown={docked}
          inert={!docked}
          className="dock nav-group nav-slide pointer-events-auto relative flex items-center gap-0.5 rounded-2xl border border-line bg-card/85 p-1.5 shadow-[0_12px_40px_rgb(8_12_18/0.16)] backdrop-blur-xl [--from:1.5rem]"
        >
          {links("flex flex-col items-center gap-1.5 whitespace-nowrap rounded-xl px-3.5 py-2 text-xs font-medium", "text-accent", true, everyPage)}
          <Link href="/contact" className="btn ml-1.5 min-h-12 whitespace-nowrap rounded-xl px-4 text-sm max-xl:hidden">
            Let&apos;s work together
            <ArrowRight className="size-4" aria-hidden />
          </Link>
        </nav>
      </div>

      <nav
        aria-label="Dock"
        data-shown={docked}
        inert={!docked}
        className="dock nav-group fixed inset-x-0 bottom-0 z-50 grid h-[calc(4.25rem+env(safe-area-inset-bottom))] grid-cols-5 rounded-t-2xl border-t border-line bg-card/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl [--from:1rem] lg:hidden"
      >
        {links(tab, tabActive, true, pages.filter((page) => page.tab))}
        <button type="button" popoverTarget="site-menu" className={cn(tab, "text-ink-2")}>
          <Menu className="size-[18px]" strokeWidth={1.5} aria-hidden />
          Menu
        </button>
      </nav>

      <div id="site-menu" popover="auto" className="rounded-t-2xl border-t border-line bg-card p-4 pb-[calc(1.5rem+env(safe-area-inset-bottom))] text-ink lg:hidden">
        <nav aria-label="All pages" className="grid grid-cols-2 gap-2">
          {links("flex min-h-12 items-center gap-3 rounded-lg border border-line px-4 text-sm", "border-accent/40 text-accent", true, everyPage)}
        </nav>
        <Link href="/contact" onClick={() => document.getElementById("site-menu")?.hidePopover()} className="btn mt-3 w-full">
          Let&apos;s work together
          <ArrowRight className="size-[18px]" aria-hidden />
        </Link>
      </div>

      <button
        type="button"
        aria-label="Back to top"
        data-shown={docked}
        inert={!docked}
        onClick={() => window.scrollTo({ top: 0 })}
        className="dock liquid fixed bottom-[calc(5.25rem+env(safe-area-inset-bottom))] right-4 z-50 grid size-12 place-items-center rounded-full bg-ink text-page shadow-[0_8px_24px_rgb(8_12_18/0.2)] lg:bottom-7 lg:right-7"
      >
        <ArrowUp className="size-5" aria-hidden />
      </button>
    </>
  );
}
