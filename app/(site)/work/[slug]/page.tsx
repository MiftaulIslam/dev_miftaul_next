import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import CaseStudy, { CaseActions } from "@/components/site/CaseStudy";
import { findPortfolioProjectBySlug, getPortfolioProjects } from "@/lib/projects/server";
import {
  absoluteUrl,
  breadcrumbNode,
  jsonLd,
  pageMetadata,
  PERSON_ID,
  projectUrl,
  WEBSITE_ID,
} from "@/lib/seo";
import type { PortfolioProject } from "@/types/projects";

/** Built ahead of time. Saving a project in the dashboard refreshes it, and a new one gets its page on the first visit. */
export const revalidate = 60;

type Params = Promise<{ slug: string }>;

export async function generateStaticParams() {
  return (await getPortfolioProjects()).map((project) => ({ slug: project.id }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const found = await findPortfolioProjectBySlug(slug);
  if (!found) return { title: "Case not found", robots: { index: false } };
  const { project } = found;

  return pageMetadata({
    title: `${project.name}: ${project.discipline} case study`,
    description: project.outcome,
    path: `/work/${project.id}`,
    images: project.plate.src ? [project.plate.src] : undefined,
    type: "article",
  });
}

/** The case page, the project it describes, and who wrote it — one graph. */
function caseJsonLd(project: PortfolioProject) {
  const url = projectUrl(project);
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": url,
        url,
        name: `${project.name}: ${project.discipline} case study`,
        description: project.outcome,
        isPartOf: { "@id": WEBSITE_ID },
        author: { "@id": PERSON_ID },
        primaryImageOfPage: project.plate.src ? absoluteUrl(project.plate.src) : undefined,
        about: {
          "@type": "CreativeWork",
          name: project.name,
          description: project.problem,
          url: project.links.live,
          keywords: project.builtWith || undefined,
          contributor: { "@id": PERSON_ID },
        },
        breadcrumb: breadcrumbNode([
          { name: "Home", path: "/" },
          { name: "Projects", path: "/work" },
          { name: project.name, path: `/work/${project.id}` },
        ]),
      },
    ],
  };
}

export default async function WorkCasePage({ params }: { params: Params }) {
  const { slug } = await params;
  const found = await findPortfolioProjectBySlug(slug);
  if (!found) notFound();

  const { project, previous, next } = found;

  return (
    <main className="wrap max-w-5xl pb-16 pt-28 md:pt-36">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(caseJsonLd(project)) }} />
      <Link href="/work" className="mono inline-flex min-h-11 items-center gap-2 text-ink-3 hover:text-accent">
        <ArrowLeft className="size-4" aria-hidden />
        All projects
      </Link>

      <div className="mt-8">
        <CaseStudy project={project} as="h1" />
      </div>
      <div className="mt-14 border-t border-line pt-8">
        <CaseActions project={project} />
      </div>

      <nav aria-label="Other projects" className="mt-20 grid gap-4 border-t border-line pt-8 sm:grid-cols-2">
        {[
          { item: previous, label: "Previous", align: "" },
          { item: next, label: "Next", align: "sm:col-start-2 sm:text-right" },
        ].map(({ item, label, align }) =>
          item ? (
            <Link key={label} href={`/work/${item.id}`} className={`group block ${align}`}>
              <span className="mono text-ink-3">{label}</span>
              <span className="mt-1 block font-semibold group-hover:text-accent">{item.name}</span>
            </Link>
          ) : null,
        )}
      </nav>
    </main>
  );
}
