import { revalidatePath } from "next/cache";
import { after, NextResponse } from "next/server";

import { cleanDoc, isOwnImage, nodeText } from "@/lib/blog/doc";
import { requireDashboardAuth } from "@/lib/dashboard/api-auth";
import { createBlog, deleteBlog, getBlog, listBlogs, updateBlog, type BlogInput } from "@/lib/dashboard/db";
import { slugifyTitle } from "@/lib/dashboard/slugify";
import { pingIndexNow } from "@/lib/indexnow";

type Payload = Record<string, unknown>;

const text = (value: unknown) => (typeof value === "string" ? value.trim() : "");

function normalizeId(value: unknown) {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}

function normalizePayload(payload: Payload): BlogInput {
  const title = text(payload.title);
  const body = cleanDoc(payload.body);
  const published = payload.published === true;
  const date = new Date(text(payload.publishedAt));
  return {
    title,
    // A title with no Latin letters gives no slug, so the date stands in.
    slug: slugifyTitle(text(payload.slug)) || slugifyTitle(title) || `post-${Date.now().toString(36)}`,
    excerpt: text(payload.excerpt),
    content: nodeText(body),
    body,
    cover: isOwnImage(payload.cover) ? payload.cover : "",
    coverAlt: text(payload.coverAlt),
    tags: [...new Set((Array.isArray(payload.tags) ? payload.tags : []).map(text).filter(Boolean))].slice(0, 8),
    seoTitle: text(payload.seoTitle),
    seoDescription: text(payload.seoDescription),
    published,
    publishedAt: Number.isNaN(date.getTime()) ? (published ? new Date().toISOString() : "") : date.toISOString(),
  };
}

const fail = (error: string, status: number) => NextResponse.json({ error }, { status });

/** Two posts can't share an address. */
async function save<T>(write: () => Promise<T>) {
  try {
    return await write();
  } catch (error) {
    if ((error as { code?: string }).code === "23505") return fail("Another post already uses this address. Change it under Post settings.", 409);
    throw error;
  }
}

/** Drafts are saved every few seconds while typing. Only a change visitors can see refreshes the site. */
function refresh(slugs: string[]) {
  revalidatePath("/", "layout");
  after(() => pingIndexNow(["/blog", ...slugs.map((slug) => `/blog/${slug}`)]));
}

export async function GET() {
  const unauthorized = await requireDashboardAuth();
  if (unauthorized) return unauthorized;

  return NextResponse.json(await listBlogs());
}

export async function POST(request: Request) {
  const unauthorized = await requireDashboardAuth();
  if (unauthorized) return unauthorized;

  const payload = (await request.json().catch(() => null)) as Payload | null;
  if (!payload) return fail("Invalid payload.", 400);
  const input = normalizePayload(payload);
  if (!input.title) return fail("Give the post a title first.", 400);

  const created = await save(() => createBlog(input));
  if (created instanceof NextResponse) return created;
  if (created.published) refresh([created.slug]);
  return NextResponse.json(created);
}

export async function PUT(request: Request) {
  const unauthorized = await requireDashboardAuth();
  if (unauthorized) return unauthorized;

  const payload = (await request.json().catch(() => null)) as Payload | null;
  const id = normalizeId(payload?.id);
  if (!payload || !id) return fail("id is required.", 400);
  const input = normalizePayload(payload);
  if (!input.title) return fail("Give the post a title first.", 400);

  const before = await getBlog(id);
  const updated = before && (await save(() => updateBlog(id, input)));
  if (!updated) return fail("Blog not found.", 404);
  if (updated instanceof NextResponse) return updated;
  if (before.published || updated.published) refresh([...new Set([before.slug, updated.slug])]);
  return NextResponse.json(updated);
}

export async function DELETE(request: Request) {
  const unauthorized = await requireDashboardAuth();
  if (unauthorized) return unauthorized;

  const payload = (await request.json().catch(() => null)) as Payload | null;
  const id = normalizeId(payload?.id);
  if (!id) return fail("id is required.", 400);

  const before = await getBlog(id);
  await deleteBlog(id);
  if (before?.published) refresh([before.slug]);
  return NextResponse.json({ success: true });
}
