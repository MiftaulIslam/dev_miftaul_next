"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Code, X } from "lucide-react";

import CaseStudy, { CaseActions } from "@/components/site/CaseStudy";
import { cn } from "@/lib/cn";
import type { PortfolioProject } from "@/types/projects";

const pathOf = (project: PortfolioProject) => `/work/${project.id}`;

/**
 * A card opens its case study in a drawer. The address changes to the case's own
 * page, so it can be shared or reloaded, and Back closes the drawer.
 */
export default function ProjectGrid({ projects, headingLevel: Title = "h3", filterable = false }: { projects: PortfolioProject[]; headingLevel?: "h2" | "h3"; filterable?: boolean }) {
  const [filter, setFilter] = useState("All");
  const filters = ["All", ...new Set(projects.map((project) => project.discipline).filter(Boolean))];
  const inFilter = (name: string) => (name === "All" ? projects : projects.filter((project) => project.discipline === name));

  const drawer = useRef<HTMLDialogElement>(null);
  // Stays set after closing, so the content is still there while the drawer slides out.
  const [open, setOpen] = useState<PortfolioProject>();

  const show = (project: PortfolioProject) => {
    setOpen(project);
    if (!drawer.current?.open) drawer.current?.showModal();
    drawer.current?.querySelector("[data-scroll]")?.scrollTo({ top: 0, behavior: "instant" });
  };

  useEffect(() => {
    // Back, Forward, and returning from another page to an address the drawer set.
    const follow = () => {
      const project = projects.find((item) => pathOf(item) === location.pathname);
      if (project) show(project);
      else drawer.current?.close();
    };
    follow();
    addEventListener("popstate", follow);
    return () => removeEventListener("popstate", follow);
  }, [projects]);

  return (
    <>
      {filterable ? (
        <div role="group" aria-label="Filter projects" className="mt-10 flex flex-wrap gap-1 rounded-2xl border border-line bg-card p-1.5 sm:w-fit">
          {filters.map((name) => (
            <button
              key={name}
              type="button"
              aria-pressed={filter === name}
              onClick={() => setFilter(name)}
              className={cn(
                "flex min-h-11 grow items-center justify-center gap-2 rounded-xl px-4 text-[15px] font-semibold transition-colors duration-200",
                filter === name ? "bg-accent text-page" : "text-ink-2 hover:bg-accent/12 hover:text-accent",
              )}
            >
              {name}
              <span className="text-[13px] font-medium tabular-nums opacity-75">{inFilter(name).length}</span>
            </button>
          ))}
        </div>
      ) : null}

      <ul className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {inFilter(filter).map((project) => (
          <li key={project.id} className="card-lift group relative flex flex-col rounded-2xl border border-line bg-card hover:border-accent/50">
            <div className="relative aspect-[1.9] overflow-hidden rounded-t-[15px] bg-page">
              {project.plate.src ? (
                <Image
                  src={project.plate.src}
                  alt={project.plate.caption || `${project.name} screenshot`}
                  fill
                  sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
                  className="object-cover transition-transform duration-700 ease-out motion-safe:group-hover:scale-[1.07]"
                  style={{ objectPosition: project.plate.focus ?? "50% 0%" }}
                />
              ) : null}
              <div aria-hidden className="absolute inset-0 bg-linear-to-t from-card via-card/20 via-35% to-transparent" />
              {project.links.source ? (
                <a
                  href={project.links.source}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${project.name} source code`}
                  className="absolute right-3 top-3 z-10 grid size-10 place-items-center rounded-full bg-page/70 text-ink backdrop-blur hover:text-accent"
                >
                  <Code className="size-4" aria-hidden />
                </a>
              ) : null}
            </div>
            <div className="flex flex-1 flex-col p-6 pr-5">
              <Title className="text-lg font-bold leading-snug tracking-tight">
                <Link
                  href={pathOf(project)}
                  prefetch={false}
                  aria-haspopup="dialog"
                  onClick={(event) => {
                    // A new tab or window still gets the full page.
                    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
                    event.preventDefault();
                    history.pushState(null, "", pathOf(project));
                    show(project);
                  }}
                  className="transition-colors after:absolute after:inset-0 group-hover:text-accent"
                >
                  {project.name}
                </Link>
              </Title>
              <p className="mb-5 mt-2 line-clamp-4 text-sm leading-relaxed text-ink-2">{project.outcome}</p>
              <p className="mt-auto pr-12 text-sm font-semibold text-accent">Read the case study</p>
            </div>
            {/* Decoration: a click falls through to the title link, which covers the card. */}
            <span aria-hidden className="notch pointer-events-none">
              <ArrowUpRight className="size-5 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </span>
          </li>
        ))}
      </ul>

      <dialog
        ref={drawer}
        aria-labelledby="case-title"
        className="drawer"
        // The dialog itself is only hit outside its panel: on the backdrop.
        onClick={(event) => event.target === event.currentTarget && event.currentTarget.close()}
        // React also passes up the close event of the picture viewer inside.
        onClose={(event) => event.target === event.currentTarget && open && location.pathname === pathOf(open) && history.back()}
      >
        <div className="flex h-full flex-col">
          <div className="flex items-center justify-between gap-4 border-b border-line py-3 pl-5 pr-3 sm:pl-10 sm:pr-5">
            <p className="text-sm font-semibold text-ink-2">Case study</p>
            <button
              type="button"
              aria-label="Close case study"
              onClick={() => drawer.current?.close()}
              className="grid size-11 place-items-center rounded-xl text-ink transition-colors hover:bg-accent/12 hover:text-accent"
            >
              <X className="size-5" aria-hidden />
            </button>
          </div>
          <div data-scroll tabIndex={-1} className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-16 pt-8 outline-none sm:px-10 sm:pt-10">
            {open ? <CaseStudy project={open} as="h2" /> : null}
          </div>
          {open ? (
            <div className="border-t border-line px-5 pb-[calc(0.75rem+env(safe-area-inset-bottom))] pt-3 sm:px-10">
              <CaseActions project={open} />
            </div>
          ) : null}
        </div>
      </dialog>
    </>
  );
}
