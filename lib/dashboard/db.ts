import "server-only";

import { cleanDoc, docFromText } from "@/lib/blog/doc";
import { getSql } from "@/lib/db";
import { fallbackProfile } from "@/lib/dashboard/fallback-profile";
import { normalizeCv, type CvData, type CvRecord, type CvRole } from "@/lib/resume/cv";
import { DEFAULT_CV } from "@/lib/resume/default-cv";
import { normalizeContent, type SiteContent } from "@/lib/site-content";
import type {
  BlogRecord,
  DashboardOverview,
  ExperienceRecord,
  MessageRecord,
  PortfolioSettings,
  ReviewRecord,
  SocialLink,
  ProjectRecord,
  SkillItem,
  SkillSection,
} from "@/lib/dashboard/types";

type Row = Record<string, unknown>;

function parseNumber(value: unknown, fallback = 0) {
  const next = Number(value);
  return Number.isFinite(next) ? next : fallback;
}

function parseString(value: unknown, fallback = "") {
  return typeof value === "string" ? value : fallback;
}

function parseBoolean(value: unknown, fallback = false) {
  return typeof value === "boolean" ? value : fallback;
}

function parseJsonArray<T>(value: unknown): T[] {
  if (Array.isArray(value)) {
    return value as T[];
  }

  if (typeof value === "string") {
    try {
      const parsed = JSON.parse(value);
      return Array.isArray(parsed) ? (parsed as T[]) : [];
    } catch {
      return [];
    }
  }

  return [];
}

function toIsoDate(value: unknown) {
  if (typeof value === "string") return value;
  if (value instanceof Date) return value.toISOString();
  return new Date().toISOString();
}

function mapSettings(row: Row): PortfolioSettings {
  const socials = parseJsonArray<SocialLink>(row.socials).map((item) => ({
    iconName: parseString(item?.iconName, "link"),
    link: parseString(item?.link),
  }));

  return {
    id: parseNumber(row.id, 1),
    name: parseString(row.name, fallbackProfile.name),
    totalProjects: parseNumber(row.total_projects, fallbackProfile.totalProjects),
    yearsOfExperience: parseNumber(row.years_of_experience, fallbackProfile.yearsOfExperience),
    availability: parseString(row.availability, fallbackProfile.availability),
    designations: parseJsonArray<string>(row.designations),
    shortSummary: parseString(row.short_summary, fallbackProfile.shortSummary),
    primaryAvatar: parseString(row.primary_avatar, fallbackProfile.primaryAvatar),
    subAvatar: parseString(row.sub_avatar, fallbackProfile.subAvatar),
    bannerImage: parseString(row.banner_image, fallbackProfile.bannerImage),
    location: parseString(row.location, fallbackProfile.location),
    email: parseString(row.email, fallbackProfile.email),
    phone: parseString(row.phone, fallbackProfile.phone),
    socials: socials.length ? socials : fallbackProfile.socials,
    happyClients: parseNumber(row.happy_clients, fallbackProfile.happyClients),
    currentlyFocusedOn: parseJsonArray<string>(row.currently_focused_on),
    detailedSummary: parseString(row.detailed_summary, fallbackProfile.detailedSummary),
    updatedAt: toIsoDate(row.updated_at),
  };
}

function mapExperience(row: Row): ExperienceRecord {
  return {
    id: parseNumber(row.id),
    title: parseString(row.title),
    company: parseString(row.company),
    location: parseString(row.location),
    duration: parseString(row.duration),
    type: parseString(row.type),
    description: parseJsonArray<string>(row.description),
    tech: parseJsonArray<string>(row.tech),
    current: parseBoolean(row.current),
    accent: parseString(row.accent, "#3b82f6"),
    logo: parseString(row.logo),
    sortOrder: parseNumber(row.sort_order),
  };
}

function mapBlog(row: Row): BlogRecord {
  return {
    id: parseNumber(row.id),
    title: parseString(row.title),
    slug: parseString(row.slug),
    excerpt: parseString(row.excerpt),
    content: parseString(row.content),
    body: row.body ? cleanDoc(row.body) : docFromText(parseString(row.content)),
    cover: parseString(row.cover),
    coverAlt: parseString(row.cover_alt),
    tags: parseJsonArray<string>(row.tags),
    seoTitle: parseString(row.seo_title),
    seoDescription: parseString(row.seo_description),
    published: parseBoolean(row.published),
    publishedAt: row.published_at ? new Date(row.published_at as string).toISOString() : "",
    updatedAt: toIsoDate(row.updated_at),
  };
}

function mapReview(row: Row): ReviewRecord {
  return {
    id: parseNumber(row.id),
    clientName: parseString(row.client_name),
    clientRole: parseString(row.client_role),
    company: parseString(row.company),
    photo: parseString(row.photo),
    quote: parseString(row.quote),
    featured: parseBoolean(row.featured),
    updatedAt: toIsoDate(row.updated_at),
  };
}

function mapMessage(row: Row): MessageRecord {
  return {
    id: parseNumber(row.id),
    name: parseString(row.name),
    email: parseString(row.email),
    subject: parseString(row.subject),
    message: parseString(row.message),
    read: parseBoolean(row.read),
    createdAt: toIsoDate(row.created_at),
    updatedAt: toIsoDate(row.updated_at),
  };
}

function slugify(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)+/g, "");
}

export type PortfolioSettingsInput = Omit<PortfolioSettings, "id" | "updatedAt">;

export async function getPortfolioSettings() {
  const sql = getSql();
  const rows = await sql`SELECT * FROM portfolio_settings WHERE id = 1 LIMIT 1`;
  const row = rows[0] as Row | undefined;
  return row ? mapSettings(row) : null;
}

export async function getPublicPortfolioSettings() {
  const settings = await getPortfolioSettings();
  return settings ?? fallbackProfile;
}

export async function upsertPortfolioSettings(input: PortfolioSettingsInput) {
  const sql = getSql();
  const rows = await sql`
    INSERT INTO portfolio_settings (
      id,
      name,
      total_projects,
      years_of_experience,
      availability,
      designations,
      short_summary,
      primary_avatar,
      sub_avatar,
      banner_image,
      location,
      email,
      phone,
      socials,
      happy_clients,
      currently_focused_on,
      detailed_summary,
      updated_at
    )
    VALUES (
      1,
      ${input.name},
      ${input.totalProjects},
      ${input.yearsOfExperience},
      ${input.availability},
      ${JSON.stringify(input.designations)}::jsonb,
      ${input.shortSummary},
      ${input.primaryAvatar},
      ${input.subAvatar},
      ${input.bannerImage},
      ${input.location},
      ${input.email},
      ${input.phone},
      ${JSON.stringify(input.socials)}::jsonb,
      ${input.happyClients},
      ${JSON.stringify(input.currentlyFocusedOn)}::jsonb,
      ${input.detailedSummary},
      NOW()
    )
    ON CONFLICT (id)
    DO UPDATE SET
      name = EXCLUDED.name,
      total_projects = EXCLUDED.total_projects,
      years_of_experience = EXCLUDED.years_of_experience,
      availability = EXCLUDED.availability,
      designations = EXCLUDED.designations,
      short_summary = EXCLUDED.short_summary,
      primary_avatar = EXCLUDED.primary_avatar,
      sub_avatar = EXCLUDED.sub_avatar,
      banner_image = EXCLUDED.banner_image,
      location = EXCLUDED.location,
      email = EXCLUDED.email,
      phone = EXCLUDED.phone,
      socials = EXCLUDED.socials,
      happy_clients = EXCLUDED.happy_clients,
      currently_focused_on = EXCLUDED.currently_focused_on,
      detailed_summary = EXCLUDED.detailed_summary,
      updated_at = NOW()
    RETURNING *
  `;

  return mapSettings(rows[0] as Row);
}

function mapSection(row: Row): SkillSection {
  return {
    id: parseNumber(row.id),
    key: parseString(row.key),
    title: parseString(row.title),
    subtitle: parseString(row.subtitle),
    description: parseString(row.description),
    layer: parseString(row.layer),
    accent: parseString(row.accent, "#60a5fa"),
    sortOrder: parseNumber(row.sort_order),
    skills: parseJsonArray<SkillItem>(row.skills).map((skill) => ({
      id: parseNumber(skill?.id),
      sectionId: parseNumber(skill?.sectionId),
      name: parseString(skill?.name),
      title: parseString(skill?.title),
      icon: parseString(skill?.icon),
      note: parseString(skill?.note),
      // 0.55 matches the seed default: mid weight, no visual emphasis either way.
      weight: parseNumber(skill?.weight, 0.55),
      sortOrder: parseNumber(skill?.sortOrder),
    })),
  };
}

export async function listSkillSections(): Promise<SkillSection[]> {
  const sql = getSql();
  const rows = await sql`
    SELECT
      s.id,
      s.key,
      s.title,
      s.subtitle,
      s.description,
      s.layer,
      s.accent,
      s.sort_order,
      COALESCE(
        jsonb_agg(
          jsonb_build_object(
            'id', i.id,
            'sectionId', i.section_id,
            'name', i.name,
            'title', i.title,
            'icon', i.icon,
            'note', i.note,
            'weight', i.weight,
            'sortOrder', i.sort_order
          )
          ORDER BY i.sort_order, i.id
        ) FILTER (WHERE i.id IS NOT NULL),
        '[]'::jsonb
      ) AS skills
    FROM v2_skill_sections s
    LEFT JOIN v2_skill_items i ON i.section_id = s.id
    GROUP BY s.id
    ORDER BY s.sort_order, s.id
  `;

  return (rows as Row[]).map(mapSection);
}

/** Never throws: the reel falls back to its static copy rather than showing an error. */
export async function listSkillSectionsSafe(): Promise<SkillSection[]> {
  try {
    return await listSkillSections();
  } catch {
    return [];
  }
}

async function getSection(id: number): Promise<SkillSection | null> {
  const sections = await listSkillSections();
  return sections.find((section) => section.id === id) ?? null;
}

export async function createSkillSection(input: {
  key?: string;
  title: string;
  subtitle?: string;
  description?: string;
  layer?: string;
  accent?: string;
  sortOrder?: number;
}) {
  const sql = getSql();
  const key = input.key?.trim() || slugify(input.title);
  const rows = await sql`
    INSERT INTO v2_skill_sections (key, title, subtitle, description, layer, accent, sort_order, updated_at)
    VALUES (
      ${key},
      ${input.title},
      ${input.subtitle ?? ""},
      ${input.description ?? ""},
      ${input.layer ?? ""},
      ${input.accent ?? "#60a5fa"},
      ${input.sortOrder ?? 0},
      NOW()
    )
    RETURNING id
  `;
  return getSection(parseNumber((rows as Row[])[0]?.id));
}

export async function updateSkillSection(
  id: number,
  input: {
    key?: string;
    title: string;
    subtitle?: string;
    description?: string;
    layer?: string;
    accent?: string;
    sortOrder?: number;
  },
) {
  const sql = getSql();
  const key = input.key?.trim() || slugify(input.title);
  const rows = await sql`
    UPDATE v2_skill_sections
    SET
      key = ${key},
      title = ${input.title},
      subtitle = ${input.subtitle ?? ""},
      description = ${input.description ?? ""},
      layer = ${input.layer ?? ""},
      accent = ${input.accent ?? "#60a5fa"},
      sort_order = ${input.sortOrder ?? 0},
      updated_at = NOW()
    WHERE id = ${id}
    RETURNING id
  `;
  if (!(rows as Row[]).length) return null;
  return getSection(id);
}

export async function deleteSkillSection(id: number) {
  const sql = getSql();
  // The items go with it via ON DELETE CASCADE.
  await sql`DELETE FROM v2_skill_sections WHERE id = ${id}`;
}

export async function createSkillItem(input: {
  sectionId: number;
  name: string;
  title?: string;
  icon?: string;
  note?: string;
  weight?: number;
  sortOrder?: number;
}) {
  const sql = getSql();
  const rows = await sql`
    INSERT INTO v2_skill_items (section_id, name, title, icon, note, weight, sort_order, updated_at)
    VALUES (
      ${input.sectionId},
      ${input.name},
      ${input.title ?? ""},
      ${input.icon ?? ""},
      ${input.note ?? ""},
      ${input.weight ?? 0.55},
      ${input.sortOrder ?? 0},
      NOW()
    )
    RETURNING id
  `;
  return { id: parseNumber((rows as Row[])[0]?.id) };
}

export async function updateSkillItem(
  id: number,
  input: {
    name: string;
    title?: string;
    icon?: string;
    note?: string;
    weight?: number;
    sortOrder?: number;
  },
) {
  const sql = getSql();
  const rows = await sql`
    UPDATE v2_skill_items
    SET
      name = ${input.name},
      title = ${input.title ?? ""},
      icon = ${input.icon ?? ""},
      note = ${input.note ?? ""},
      weight = ${input.weight ?? 0.55},
      sort_order = ${input.sortOrder ?? 0},
      updated_at = NOW()
    WHERE id = ${id}
    RETURNING id
  `;
  return (rows as Row[]).length ? { id } : null;
}

export async function deleteSkillItem(id: number) {
  const sql = getSql();
  await sql`DELETE FROM v2_skill_items WHERE id = ${id}`;
}

export type ExperienceInput = Omit<ExperienceRecord, "id" | "sortOrder"> & { sortOrder?: number };

export async function listExperiences() {
  const sql = getSql();
  const rows = await sql`SELECT * FROM experiences ORDER BY sort_order ASC, id ASC`;
  return (rows as Row[]).map(mapExperience);
}

export async function createExperience(input: ExperienceInput) {
  const sql = getSql();
  const nextOrderRows =
    await sql`SELECT COALESCE(MAX(sort_order), 0) + 1 AS next_order FROM experiences`;
  const sortOrder = input.sortOrder ?? parseNumber(nextOrderRows[0]?.next_order, 1);

  const rows = await sql`
    INSERT INTO experiences (
      title, company, location, duration, type, description, tech, current, accent, logo, sort_order, updated_at
    )
    VALUES (
      ${input.title},
      ${input.company},
      ${input.location},
      ${input.duration},
      ${input.type},
      ${JSON.stringify(input.description)}::jsonb,
      ${JSON.stringify(input.tech)}::jsonb,
      ${input.current},
      ${input.accent},
      ${input.logo},
      ${sortOrder},
      NOW()
    )
    RETURNING *
  `;
  return mapExperience(rows[0] as Row);
}

export async function updateExperience(id: number, input: ExperienceInput) {
  const sql = getSql();
  const rows = await sql`
    UPDATE experiences
    SET
      title = ${input.title},
      company = ${input.company},
      location = ${input.location},
      duration = ${input.duration},
      type = ${input.type},
      description = ${JSON.stringify(input.description)}::jsonb,
      tech = ${JSON.stringify(input.tech)}::jsonb,
      current = ${input.current},
      accent = ${input.accent},
      logo = ${input.logo},
      sort_order = ${input.sortOrder ?? 0},
      updated_at = NOW()
    WHERE id = ${id}
    RETURNING *
  `;

  const row = rows[0] as Row | undefined;
  return row ? mapExperience(row) : null;
}

export async function deleteExperience(id: number) {
  const sql = getSql();
  await sql`DELETE FROM experiences WHERE id = ${id}`;
}

export type BlogInput = Omit<BlogRecord, "id" | "updatedAt">;

export async function listBlogs() {
  const sql = getSql();
  const rows = await sql`SELECT * FROM blogs ORDER BY COALESCE(published_at, updated_at) DESC, id DESC`;
  return (rows as Row[]).map(mapBlog);
}

export async function getBlog(id: number) {
  const sql = getSql();
  const rows = await sql`SELECT * FROM blogs WHERE id = ${id}`;
  return rows[0] ? mapBlog(rows[0] as Row) : null;
}

export async function createBlog(input: BlogInput) {
  const sql = getSql();
  const rows = await sql`
    INSERT INTO blogs (title, slug, excerpt, content, body, cover, cover_alt, tags, seo_title, seo_description, published, published_at, updated_at)
    VALUES (
      ${input.title}, ${input.slug}, ${input.excerpt}, ${input.content}, ${JSON.stringify(input.body)}::jsonb, ${input.cover}, ${input.coverAlt},
      ${JSON.stringify(input.tags)}::jsonb, ${input.seoTitle}, ${input.seoDescription}, ${input.published}, ${input.publishedAt || null}, NOW()
    )
    RETURNING *
  `;
  return mapBlog(rows[0] as Row);
}

export async function updateBlog(id: number, input: BlogInput) {
  const sql = getSql();
  const rows = await sql`
    UPDATE blogs
    SET
      title = ${input.title},
      slug = ${input.slug},
      excerpt = ${input.excerpt},
      content = ${input.content},
      body = ${JSON.stringify(input.body)}::jsonb,
      cover = ${input.cover},
      cover_alt = ${input.coverAlt},
      tags = ${JSON.stringify(input.tags)}::jsonb,
      seo_title = ${input.seoTitle},
      seo_description = ${input.seoDescription},
      published = ${input.published},
      published_at = ${input.publishedAt || null},
      updated_at = NOW()
    WHERE id = ${id}
    RETURNING *
  `;

  const row = rows[0] as Row | undefined;
  return row ? mapBlog(row) : null;
}

export async function deleteBlog(id: number) {
  const sql = getSql();
  await sql`DELETE FROM blogs WHERE id = ${id}`;
}

export type ReviewInput = Omit<ReviewRecord, "id" | "updatedAt">;

export async function listReviews() {
  const sql = getSql();
  const rows = await sql`SELECT * FROM reviews ORDER BY updated_at DESC, id DESC`;
  return (rows as Row[]).map(mapReview);
}

export async function createReview(input: ReviewInput) {
  const sql = getSql();
  const rows = await sql`
    INSERT INTO reviews (client_name, client_role, company, photo, quote, featured, updated_at)
    VALUES (${input.clientName}, ${input.clientRole}, ${input.company}, ${input.photo}, ${input.quote}, ${input.featured}, NOW())
    RETURNING *
  `;
  return mapReview(rows[0] as Row);
}

export async function updateReview(id: number, input: ReviewInput) {
  const sql = getSql();
  const rows = await sql`
    UPDATE reviews
    SET
      client_name = ${input.clientName},
      client_role = ${input.clientRole},
      company = ${input.company},
      photo = ${input.photo},
      quote = ${input.quote},
      featured = ${input.featured},
      updated_at = NOW()
    WHERE id = ${id}
    RETURNING *
  `;

  const row = rows[0] as Row | undefined;
  return row ? mapReview(row) : null;
}

export async function deleteReview(id: number) {
  const sql = getSql();
  await sql`DELETE FROM reviews WHERE id = ${id}`;
}

export type MessageInput = Omit<MessageRecord, "id" | "read" | "createdAt" | "updatedAt"> & {
  read?: boolean;
};

export async function listMessages() {
  const sql = getSql();
  const rows = await sql`SELECT * FROM messages ORDER BY created_at DESC, id DESC`;
  return (rows as Row[]).map(mapMessage);
}

export async function createMessage(input: MessageInput) {
  const sql = getSql();
  const rows = await sql`
    INSERT INTO messages (name, email, subject, message, read, updated_at)
    VALUES (${input.name}, ${input.email}, ${input.subject}, ${input.message}, ${Boolean(input.read)}, NOW())
    RETURNING *
  `;
  return mapMessage(rows[0] as Row);
}

export async function updateMessageRead(id: number, read: boolean) {
  const sql = getSql();
  const rows = await sql`
    UPDATE messages
    SET read = ${read}, updated_at = NOW()
    WHERE id = ${id}
    RETURNING *
  `;
  const row = rows[0] as Row | undefined;
  return row ? mapMessage(row) : null;
}

export async function deleteMessage(id: number) {
  const sql = getSql();
  await sql`DELETE FROM messages WHERE id = ${id}`;
}

export async function getDashboardOverview(): Promise<DashboardOverview> {
  const sql = getSql();
  const rows = await sql`
    SELECT
      (SELECT COUNT(*)::int FROM portfolio_projects) AS projects,
      (SELECT COUNT(*)::int FROM reviews) AS reviews,
      (SELECT COUNT(*)::int FROM experiences) AS experiences,
      (SELECT COUNT(*)::int FROM v2_skill_items) AS skills,
      (SELECT COUNT(*)::int FROM blogs) AS blog_posts,
      (SELECT COUNT(*)::int FROM messages WHERE NOT read) AS messages,
      (
        SELECT MAX(updated_at)
        FROM (
          SELECT updated_at FROM portfolio_settings
          UNION ALL
          SELECT updated_at FROM portfolio_projects
          UNION ALL
          SELECT updated_at FROM experiences
          UNION ALL
          SELECT updated_at FROM v2_skill_items
          UNION ALL
          SELECT updated_at FROM reviews
          UNION ALL
          SELECT updated_at FROM blogs
          UNION ALL
          SELECT updated_at FROM messages
        ) updates
      ) AS last_updated
  `;

  const row = rows[0] as Row;
  return {
    projects: parseNumber(row.projects),
    reviews: parseNumber(row.reviews),
    experiences: parseNumber(row.experiences),
    skills: parseNumber(row.skills),
    blogPosts: parseNumber(row.blog_posts),
    messages: parseNumber(row.messages),
    lastUpdated: row.last_updated ? toIsoDate(row.last_updated) : null,
  };
}

/* ── Projects ─────────────────────────────────────────────────────────────── */

const BLANK_PROJECT: ProjectInput = {
  name: "", year: "", discipline: "", role: "", problem: "", outcome: "",
  builtWith: "", showBuiltWith: true, accent: "#3b82f6",
  plateSrc: "", plateCaption: "", plateFocus: "", gallery: [],
  linkLive: "", linkSource: "", cases: [],
};

/** One JSON document per project: only the address, the order and the homepage switch are queried. */
function mapProject(row: Row): ProjectRecord {
  return {
    ...BLANK_PROJECT,
    ...(row.data as Partial<ProjectInput>),
    id: parseNumber(row.id),
    slug: parseString(row.slug),
    onHome: Boolean(row.on_home),
  };
}

export type ProjectInput = Omit<ProjectRecord, "id" | "slug" | "onHome">;

export async function listProjects(): Promise<ProjectRecord[]> {
  const sql = getSql();
  const rows = await sql`SELECT * FROM portfolio_projects ORDER BY sort_order, id`;
  return (rows as Row[]).map(mapProject);
}

/** Same list, but a database failure gives an empty one, so the site can use its shipped copy. */
export async function listProjectsSafe(): Promise<ProjectRecord[]> {
  try {
    return await listProjects();
  } catch {
    return [];
  }
}

/** The slug is a public address: a taken one gets a suffix, never someone else's page. */
async function uniqueProjectSlug(desired: string, excludeId = 0) {
  const sql = getSql();
  const base = slugify(desired) || "project";
  const rows = await sql`SELECT slug FROM portfolio_projects WHERE id <> ${excludeId}`;
  const taken = new Set((rows as Row[]).map((row) => row.slug));
  let slug = base;
  for (let n = 2; taken.has(slug); n += 1) slug = `${base}-${n}`;
  return slug;
}

export async function createProject(slug: string, input: ProjectInput): Promise<ProjectRecord> {
  const sql = getSql();
  const rows = await sql`
    INSERT INTO portfolio_projects (slug, data, sort_order)
    VALUES (
      ${await uniqueProjectSlug(slug || input.name)},
      ${JSON.stringify(input)}::jsonb,
      (SELECT COALESCE(MAX(sort_order), 0) + 1 FROM portfolio_projects)
    )
    RETURNING *
  `;
  return mapProject(rows[0] as Row);
}

/** An empty slug keeps the current one, so renaming a project never breaks a shared link. */
export async function updateProject(id: number, slug: string, input: ProjectInput): Promise<ProjectRecord | null> {
  const sql = getSql();
  const nextSlug = slug ? await uniqueProjectSlug(slug, id) : null;
  const rows = await sql`
    UPDATE portfolio_projects
    SET slug = COALESCE(${nextSlug}::text, slug), data = ${JSON.stringify(input)}::jsonb, updated_at = NOW()
    WHERE id = ${id}
    RETURNING *
  `;
  return rows[0] ? mapProject(rows[0] as Row) : null;
}

export async function setProjectOnHome(id: number, onHome: boolean) {
  const sql = getSql();
  await sql`UPDATE portfolio_projects SET on_home = ${onHome}, updated_at = NOW() WHERE id = ${id}`;
}

/** `ids[0]` comes first on the site. Ids not in the list keep their position. */
export async function reorderProjects(ids: number[]) {
  const sql = getSql();
  await sql`
    UPDATE portfolio_projects AS p
    SET sort_order = o.ord, updated_at = NOW()
    FROM unnest(${ids}::int[]) WITH ORDINALITY AS o(id, ord)
    WHERE p.id = o.id
  `;
}

/** Returns the slug of the removed project. */
export async function deleteProject(id: number): Promise<string | null> {
  const sql = getSql();
  const rows = await sql`DELETE FROM portfolio_projects WHERE id = ${id} RETURNING slug`;
  return rows[0] ? parseString(rows[0].slug) : null;
}

/* ── Site content ─────────────────────────────────────────────────────────── */

export async function getSiteContent(): Promise<SiteContent> {
  const sql = getSql();
  const rows = await sql`SELECT data FROM site_content WHERE id = 1`;
  return normalizeContent(rows[0]?.data);
}

/** `42P01` is Postgres for "table does not exist": the migration has not run yet. */
export function isMissingTable(error: unknown) {
  return (error as { code?: string } | null)?.code === "42P01";
}

export async function saveSiteContent(content: SiteContent): Promise<SiteContent> {
  const sql = getSql();
  const rows = await sql`
    INSERT INTO site_content (id, data, updated_at)
    VALUES (1, ${JSON.stringify(content)}::jsonb, NOW())
    ON CONFLICT (id) DO UPDATE SET data = EXCLUDED.data, updated_at = NOW()
    RETURNING data
  `;
  return normalizeContent(rows[0]?.data);
}

// ── CVs ─────────────────────────────────────────────────────────────────────

const mapCv = (row: Row): CvRecord => ({
  id: parseNumber(row.id),
  name: parseString(row.name),
  live: parseBoolean(row.is_live),
  updatedAt: toIsoDate(row.updated_at),
  data: normalizeCv(row.data) ?? DEFAULT_CV,
});

export async function listCvs(): Promise<CvRecord[]> {
  const sql = getSql();
  const rows = await sql`SELECT * FROM cvs ORDER BY is_live DESC, updated_at DESC`;
  return (rows as Row[]).map(mapCv);
}

export async function getLiveCv(): Promise<CvData | null> {
  const sql = getSql();
  const rows = await sql`SELECT * FROM cvs WHERE is_live`;
  return rows[0] ? mapCv(rows[0] as Row).data : null;
}

/** The first CV saved goes live, since the site was showing the built-in one. */
export async function createCv(name: string, data: CvData): Promise<CvRecord> {
  const sql = getSql();
  const rows = await sql`
    INSERT INTO cvs (name, data, is_live)
    VALUES (${name}, ${JSON.stringify(data)}::jsonb, NOT EXISTS (SELECT 1 FROM cvs WHERE is_live))
    RETURNING *
  `;
  return mapCv(rows[0] as Row);
}

export async function updateCv(id: number, name: string, data: CvData): Promise<CvRecord | null> {
  const sql = getSql();
  const rows = await sql`
    UPDATE cvs SET name = ${name}, data = ${JSON.stringify(data)}::jsonb, updated_at = NOW() WHERE id = ${id} RETURNING *
  `;
  return rows[0] ? mapCv(rows[0] as Row) : null;
}

export async function setLiveCv(id: number): Promise<boolean> {
  const sql = getSql();
  // Two statements, because the one-live index is checked row by row.
  const [, rows] = await sql.transaction([
    sql`UPDATE cvs SET is_live = FALSE WHERE is_live AND EXISTS (SELECT 1 FROM cvs WHERE id = ${id})`,
    sql`UPDATE cvs SET is_live = TRUE WHERE id = ${id} RETURNING id`,
  ]);
  return rows.length > 0;
}

/** The live CV can't be deleted. */
export async function deleteCv(id: number): Promise<boolean> {
  const sql = getSql();
  const rows = await sql`DELETE FROM cvs WHERE id = ${id} AND NOT is_live RETURNING id`;
  return rows.length > 0;
}

/**
 * Jobs edited in the CV editor, in their new order. Only the fields a CV shows are written,
 * and nothing is deleted. A job with an id below 1 is new; returns what its id became.
 */
export async function saveCvRoles(roles: CvRole[]): Promise<Map<number, number>> {
  const sql = getSql();
  const created = new Map<number, number>();
  for (const [index, role] of roles.entries()) {
    if (role.id < 1) {
      const record = await createExperience({ ...role, tech: [], current: false, accent: "#3b82f6", logo: "", sortOrder: index + 1 });
      created.set(role.id, record.id);
      continue;
    }
    await sql`
      UPDATE experiences SET
        title = ${role.title}, company = ${role.company}, location = ${role.location}, duration = ${role.duration}, type = ${role.type},
        description = ${JSON.stringify(role.description)}::jsonb, sort_order = ${index + 1}, updated_at = NOW()
      WHERE id = ${role.id}
    `;
  }
  return created;
}
