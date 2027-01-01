import "server-only";

import { cache } from "react";

import { FALLBACK_PROJECTS } from "@/content/projects";
import { listProjectsSafe } from "@/lib/dashboard/db";
import { toPortfolioProject } from "@/lib/projects/map";
import type { PortfolioProject } from "@/types/projects";

/** Every project in dashboard order. Falls back to the shipped copy when the table is empty or unreachable. */
export const getPortfolioProjects = cache(async (): Promise<PortfolioProject[]> => {
  const records = await listProjectsSafe();
  return records.length ? records.map(toPortfolioProject) : FALLBACK_PROJECTS;
});

export async function findPortfolioProjectBySlug(slug: string) {
  const projects = await getPortfolioProjects();
  const position = projects.findIndex((project) => project.id === slug);
  if (position < 0) return null;

  return {
    project: projects[position],
    previous: position > 0 ? projects[position - 1] : null,
    next: position < projects.length - 1 ? projects[position + 1] : null,
  };
}
