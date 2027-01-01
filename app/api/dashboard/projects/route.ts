import { revalidatePath } from "next/cache";
import { after, NextResponse } from "next/server";

import { requireDashboardAuth } from "@/lib/dashboard/api-auth";
import {
  createProject,
  deleteProject,
  listProjects,
  reorderProjects,
  setProjectOnHome,
  updateProject,
  type ProjectInput,
} from "@/lib/dashboard/db";
import { pingIndexNow } from "@/lib/indexnow";

/** Every field is normalised before it is stored: the row is a JSON document, so nothing else checks it. */
type Payload = Record<string, unknown>;

const list = (value: unknown) => (Array.isArray(value) ? (value as Payload[]) : []);
const text = (value: unknown) => (typeof value === "string" ? value.trim() : "");

function normalizeId(value: unknown) {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}

function normalizePayload(payload: Payload): ProjectInput {
  return {
    name: text(payload.name),
    year: text(payload.year),
    discipline: text(payload.discipline),
    role: text(payload.role),
    problem: text(payload.problem),
    outcome: text(payload.outcome),
    builtWith: text(payload.builtWith),
    showBuiltWith: payload.showBuiltWith !== false,
    accent: text(payload.accent) || "#3b82f6",
    plateSrc: text(payload.plateSrc),
    plateCaption: text(payload.plateCaption),
    plateFocus: text(payload.plateFocus),
    gallery: list(payload.gallery)
      .map((slide) => ({ image: text(slide?.image), caption: text(slide?.caption) }))
      .filter((slide) => slide.image),
    linkLive: text(payload.linkLive),
    linkSource: text(payload.linkSource),
    cases: list(payload.cases)
      .map((block) => ({ heading: text(block?.heading), body: list(block?.body).map(text).filter(Boolean) }))
      .filter((block) => block.heading || block.body.length),
  };
}

export async function GET() {
  const unauthorized = await requireDashboardAuth();
  if (unauthorized) return unauthorized;

  const projects = await listProjects();
  return NextResponse.json(projects);
}

export async function POST(request: Request) {
  const unauthorized = await requireDashboardAuth();
  if (unauthorized) return unauthorized;

  const payload = (await request.json().catch(() => null)) as Payload | null;
  if (!payload) {
    return NextResponse.json({ error: "Invalid payload." }, { status: 400 });
  }

  const normalized = normalizePayload(payload);
  if (!normalized.name) {
    return NextResponse.json({ error: "name is required." }, { status: 400 });
  }

  const created = await createProject(text(payload.slug), normalized);
  revalidatePath("/", "layout");
  after(() => pingIndexNow(["/work", `/work/${created.slug}`]));
  return NextResponse.json(created);
}

export async function PUT(request: Request) {
  const unauthorized = await requireDashboardAuth();
  if (unauthorized) return unauthorized;

  const payload = (await request.json().catch(() => null)) as Payload | null;
  const id = normalizeId(payload?.id);
  if (!payload || !id) {
    return NextResponse.json({ error: "id is required." }, { status: 400 });
  }

  const normalized = normalizePayload(payload);
  if (!normalized.name) {
    return NextResponse.json({ error: "name is required." }, { status: 400 });
  }

  const updated = await updateProject(id, text(payload.slug), normalized);
  if (!updated) {
    return NextResponse.json({ error: "Project not found." }, { status: 404 });
  }

  revalidatePath("/", "layout");
  after(() => pingIndexNow(["/work", `/work/${updated.slug}`]));
  return NextResponse.json(updated);
}

/** Reorder with `{ order: [id, …] }`, or switch a project on the homepage with `{ id, onHome }`. */
export async function PATCH(request: Request) {
  const unauthorized = await requireDashboardAuth();
  if (unauthorized) return unauthorized;

  const payload = (await request.json().catch(() => null)) as Payload | null;
  const id = normalizeId(payload?.id);
  if (id && typeof payload?.onHome === "boolean") {
    await setProjectOnHome(id, payload.onHome);
    revalidatePath("/", "layout");
    return NextResponse.json({ success: true });
  }

  const order = Array.isArray(payload?.order) ? payload.order.map(normalizeId) : [];
  if (!order.length || order.some((item) => item === null) || new Set(order).size !== order.length) {
    return NextResponse.json({ error: "order must be a list of unique project ids." }, { status: 400 });
  }

  await reorderProjects(order as number[]);
  revalidatePath("/", "layout");
  return NextResponse.json({ success: true });
}

export async function DELETE(request: Request) {
  const unauthorized = await requireDashboardAuth();
  if (unauthorized) return unauthorized;

  const payload = (await request.json().catch(() => null)) as Payload | null;
  const id = normalizeId(payload?.id);
  if (!id) {
    return NextResponse.json({ error: "id is required." }, { status: 400 });
  }

  const slug = await deleteProject(id);
  revalidatePath("/", "layout");
  // The removed page now 404s; telling the engines drops it from their index sooner.
  after(() => pingIndexNow(slug ? ["/work", `/work/${slug}`] : ["/work"]));
  return NextResponse.json({ success: true });
}
