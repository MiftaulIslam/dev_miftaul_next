import type { Doc } from "../blog/doc";

export interface SocialLink {
  iconName: string;
  link: string;
}

export interface PortfolioSettings {
  id: number;
  name: string;
  totalProjects: number;
  yearsOfExperience: number;
  availability: string;
  designations: string[];
  shortSummary: string;
  primaryAvatar: string;
  subAvatar: string;
  bannerImage: string;
  location: string;
  email: string;
  phone: string;
  socials: SocialLink[];
  happyClients: number;
  currentlyFocusedOn: string[];
  detailedSummary: string;
  updatedAt: string;
}

/**
 * One skill inside a v2 section.
 *
 * `title` is the one-line role that sits beside the name in the reel
 * ("Primary UI runtime"), not a heading. `weight` is never rendered as a number
 * or a bar — it drives icon size and ordering only. There is deliberately no
 * `years` field.
 */
export interface SkillItem {
  id: number;
  sectionId: number;
  name: string;
  title: string;
  icon: string;
  note: string;
  weight: number;
  sortOrder: number;
}

/**
 * One section of the v2 skills reel — a scene, with its own authored copy.
 *
 * Distinct from `StackCategory`, which models the flat v1 chip list and carries
 * no prose. `layer` is the short word the reel prints on its slate line.
 */
export interface SkillSection {
  id: number;
  key: string;
  title: string;
  subtitle: string;
  description: string;
  layer: string;
  accent: string;
  sortOrder: number;
  skills: SkillItem[];
}

export interface ExperienceRecord {
  id: number;
  title: string;
  company: string;
  location: string;
  duration: string;
  type: string;
  description: string[];
  tech: string[];
  current: boolean;
  accent: string;
  logo: string;
  sortOrder: number;
}

export interface BlogRecord {
  id: number;
  title: string;
  slug: string;
  excerpt: string;
  /** The body as plain text, for search and word counts. */
  content: string;
  body: Doc;
  /** Banner picture. */
  cover: string;
  coverAlt: string;
  tags: string[];
  /** Empty means the title and the excerpt. */
  seoTitle: string;
  seoDescription: string;
  published: boolean;
  /** ISO date, or empty for a post that was never published. A future date keeps the post hidden until then. */
  publishedAt: string;
  updatedAt: string;
}

export interface ReviewRecord {
  id: number;
  clientName: string;
  clientRole: string;
  company: string;
  /** An uploaded picture, or empty for initials. */
  photo: string;
  quote: string;
  /** Shown on the home page. */
  featured: boolean;
  updatedAt: string;
}

export interface MessageRecord {
  id: number;
  name: string;
  email: string;
  subject: string;
  message: string;
  read: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface DashboardOverview {
  projects: number;
  reviews: number;
  experiences: number;
  skills: number;
  blogPosts: number;
  /** Unread only. */
  messages: number;
  lastUpdated: string | null;
}

/* ── v2 projects ──────────────────────────────────────────────────────────── */

/** A project as the dashboard edits it. `lib/projects/map.ts` turns it into what the site shows. */
export interface ProjectRecord {
  id: number;
  /** The /work/[slug] address. */
  slug: string;
  /** On the homepage too. Every project is on /work. */
  onHome: boolean;
  name: string;
  year: string;
  discipline: string;
  role: string;
  problem: string;
  outcome: string;
  builtWith: string;
  /** Off: the site shows a lock in place of `builtWith`, and never receives the text. */
  showBuiltWith: boolean;
  accent: string;
  /** The card image and the first slide of the case study. */
  plateSrc: string;
  plateCaption: string;
  /** CSS object-position. Empty means "50% 0%". */
  plateFocus: string;
  /** The slides after the plate. */
  gallery: { image: string; caption: string }[];
  linkLive: string;
  linkSource: string;
  cases: { heading: string; body: string[] }[];
}
