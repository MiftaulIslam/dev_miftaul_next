import type { PortfolioProject } from "@/types/projects";
import PROJECTS from "./projects.json";

/**
 * Shown only when the `portfolio_projects` table is unreachable or empty; the dashboard
 * edits the database. `npm run db:seed:projects` loads the same JSON.
 */
export const FALLBACK_PROJECTS: PortfolioProject[] = PROJECTS;
