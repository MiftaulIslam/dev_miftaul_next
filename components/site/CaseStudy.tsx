import Link from "next/link";
import { ArrowRight, ArrowUpRight, Lock } from "lucide-react";

import Carousel from "@/components/site/Carousel";
import type { PortfolioProject } from "@/types/projects";

/** The whole case study, for the drawer and for /work/[slug]. */
export default function CaseStudy({ project, as: Title }: { project: PortfolioProject; as: "h1" | "h2" }) {
  const Heading = Title === "h1" ? "h2" : "h3";
  const facts = [
    ["Role", project.role],
    ["Type", project.discipline],
    ["Year", project.year],
    ["Built with", project.builtWith ?? (
      <span key="lock" className="inline-flex items-center gap-1.5 text-ink-2">
        <Lock className="size-4" aria-hidden />
        Private
      </span>
    )],
  ].filter(([, value]) => value);
  const slides = [{ image: project.plate.src ?? "", caption: project.plate.caption, focus: project.plate.focus }, ...project.gallery].filter((slide) => slide.image);

  return (
    <article>
      {slides.length ? <Carousel key={project.id} name={project.name} slides={slides} preload={Title === "h1"} /> : null}
      <Title id="case-title" className="mt-8 text-balance text-[clamp(1.9rem,4.4vw,3.25rem)] font-bold leading-[1.1] tracking-tight">
        {project.name}
      </Title>
      <p className="mt-5 max-w-3xl text-lg leading-relaxed text-ink-2 md:text-xl">{project.outcome}</p>

      <dl className="mt-8 grid grid-cols-2 gap-x-6 gap-y-5 border-y border-line py-6 sm:grid-cols-4">
        {facts.map(([label, value]) => (
          <div key={String(label)}>
            <dt className="text-sm text-ink-3">{label}</dt>
            <dd className="mt-1 font-semibold leading-snug">{value}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-12 space-y-12">
        {[{ heading: "The problem", body: [project.problem] }, ...project.case].map((block) => (
          <section key={block.heading}>
            <Heading className="max-w-2xl text-balance text-2xl font-bold tracking-tight">{block.heading}</Heading>
            {block.body.map((paragraph) => (
              <p key={paragraph} className="mt-4 max-w-2xl text-[17px] leading-[1.8] text-ink-2">{paragraph}</p>
            ))}
          </section>
        ))}
      </div>
    </article>
  );
}

/** What the reader can do next: talk to me first, then see the product. */
export function CaseActions({ project }: { project: PortfolioProject }) {
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 sm:gap-x-6">
      <Link href="/contact" className="btn group grow max-sm:px-3 sm:grow-0">
        Let&apos;s work together
        <ArrowRight className="size-[18px] transition-transform duration-300 group-hover:translate-x-1" aria-hidden />
      </Link>
      {project.links.live ? (
        <a href={project.links.live} target="_blank" rel="noopener noreferrer" className="btn-quiet">
          Live site
          <ArrowUpRight className="size-4" aria-hidden />
        </a>
      ) : null}
      {project.links.source ? (
        <a href={project.links.source} target="_blank" rel="noopener noreferrer" className="btn-quiet">Source code</a>
      ) : null}
    </div>
  );
}
