/** A project as the site shows it. `lib/projects/map.ts` builds it from the database row. */
export interface PortfolioProject {
  /** The /work/[slug] address. */
  id: string;
  name: string;
  year: string;
  /** One noun, used as the filter on /work: "Platform", "Software", "Landing page". */
  discipline: string;
  role: string;
  problem: string;
  outcome: string;
  /** null: kept private, so the page shows a lock. */
  builtWith: string | null;
  accent: string;
  plate: { src: string | null; caption: string; focus?: string };
  /** The slides after the plate. */
  gallery: { image: string; caption: string }[];
  links: { live?: string; source?: string };
  case: { heading: string; body: string[] }[];
  /** On the homepage too. */
  onHome: boolean;
}
