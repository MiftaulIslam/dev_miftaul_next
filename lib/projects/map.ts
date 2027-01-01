import type { ProjectRecord } from "@/lib/dashboard/types";
import type { PortfolioProject } from "@/types/projects";

/** "example.com" typed in the dashboard would otherwise resolve as a path on this site. */
function absoluteLink(link: string) {
  return /^https?:\/\//i.test(link) ? link : `https://${link}`;
}

/** Database row to what the site shows. */
export function toPortfolioProject(record: ProjectRecord): PortfolioProject {
  return {
    id: record.slug,
    name: record.name,
    year: record.year,
    discipline: record.discipline,
    role: record.role,
    problem: record.problem,
    outcome: record.outcome,
    // The text stays on the server when it is switched off.
    builtWith: record.showBuiltWith ? record.builtWith : null,
    accent: record.accent,
    plate: {
      src: record.plateSrc || null,
      caption: record.plateCaption,
      ...(record.plateFocus ? { focus: record.plateFocus } : {}),
    },
    gallery: record.gallery.filter((slide) => slide.image),
    links: {
      ...(record.linkLive ? { live: absoluteLink(record.linkLive) } : {}),
      ...(record.linkSource ? { source: absoluteLink(record.linkSource) } : {}),
    },
    case: record.cases,
    onHome: record.onHome,
  };
}
