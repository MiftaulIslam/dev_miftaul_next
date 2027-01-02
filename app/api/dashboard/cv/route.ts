import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";

import { requireDashboardAuth } from "@/lib/dashboard/api-auth";
import { createCv, deleteCv, isMissingTable, listCvs, listExperiences, saveCvRoles, setLiveCv, updateCv } from "@/lib/dashboard/db";
import { normalizeCv, normalizeRoles, type CvBlock, type CvRecord } from "@/lib/resume/cv";
import { DEFAULT_CV } from "@/lib/resume/default-cv";

/** What /resume shows until a CV is saved. */
const BUILT_IN: CvRecord = { id: 0, name: "Main CV", live: true, updatedAt: "", data: DEFAULT_CV };

const fail = (error: string, status: number) => NextResponse.json({ error }, { status });

function failed(error: unknown) {
  if (isMissingTable(error)) return fail("The cvs table does not exist yet. Run `npm run db:migrate` once, then try again.", 500);
  console.error("CV request failed:", error);
  return fail("The database request failed. Nothing else was changed.", 500);
}

/** Ids given to new jobs while editing become their saved ids in the "hidden" lists. */
const renameHidden = (blocks: CvBlock[], ids: Map<number, number>): CvBlock[] =>
  blocks.map((block) =>
    block.type === "columns"
      ? { ...block, left: renameHidden(block.left, ids), right: renameHidden(block.right, ids) }
      : block.type === "experience"
        ? { ...block, hidden: block.hidden.map((id) => ids.get(id) ?? id) }
        : block,
  );

export async function GET() {
  const unauthorized = await requireDashboardAuth();
  if (unauthorized) return unauthorized;

  try {
    const roles = await listExperiences();
    const saved = await listCvs().catch((error) => {
      // Before the migration the editor still opens, on the CV the site is showing.
      if (isMissingTable(error)) return [];
      throw error;
    });
    return NextResponse.json({ cvs: saved.length ? saved : [BUILT_IN], roles });
  } catch (error) {
    return failed(error);
  }
}

/** Saves a CV: a new one without an id, over the one named, or the built-in one with id 0. `roles` is sent only when a job changed. */
export async function PUT(request: Request) {
  const unauthorized = await requireDashboardAuth();
  if (unauthorized) return unauthorized;

  const payload = await request.json().catch(() => null);
  const data = normalizeCv(payload?.data);
  const name = typeof payload?.name === "string" ? payload.name.trim().slice(0, 80) : "";
  if (!data || !name) return fail("A CV needs a name and content.", 400);

  const roles = Array.isArray(payload.roles) ? normalizeRoles(payload.roles) : null;
  if (roles?.some((role) => !role.title || !role.company)) return fail("Every job needs a title and a company.", 400);

  try {
    // First, so a missing table stops the save before any job is written.
    const saved = await listCvs();
    // The first CV stored goes on the website, so a new one must not be the first.
    if (!saved.length && payload.id === undefined) await createCv(BUILT_IN.name, BUILT_IN.data);
    if (roles) data.blocks = renameHidden(data.blocks, await saveCvRoles(roles));
    const id = Number(payload.id) || 0;
    const cv = id ? await updateCv(id, name, data) : await createCv(name, data);
    if (!cv) return fail("This CV no longer exists.", 404);
    if (cv.live || roles) revalidatePath("/", "layout");
    return NextResponse.json({ cv, cvs: await listCvs(), roles: await listExperiences() });
  } catch (error) {
    return failed(error);
  }
}

/** Puts one CV on /resume. */
export async function PATCH(request: Request) {
  const unauthorized = await requireDashboardAuth();
  if (unauthorized) return unauthorized;

  const payload = await request.json().catch(() => null);
  try {
    if (!(await setLiveCv(Number(payload?.id) || 0))) return fail("This CV no longer exists.", 404);
    revalidatePath("/resume");
    return NextResponse.json({ success: true });
  } catch (error) {
    return failed(error);
  }
}

export async function DELETE(request: Request) {
  const unauthorized = await requireDashboardAuth();
  if (unauthorized) return unauthorized;

  const payload = await request.json().catch(() => null);
  try {
    return (await deleteCv(Number(payload?.id) || 0)) ? NextResponse.json({ success: true }) : fail("The CV on the website can't be deleted. Put another one on the website first.", 409);
  } catch (error) {
    return failed(error);
  }
}
