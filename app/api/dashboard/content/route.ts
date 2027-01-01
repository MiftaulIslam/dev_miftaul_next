import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";

import { requireDashboardAuth } from "@/lib/dashboard/api-auth";
import { getSiteContent, isMissingTable, saveSiteContent } from "@/lib/dashboard/db";
import { DEFAULT_CONTENT, normalizeContent } from "@/lib/site-content";

export async function GET() {
  const unauthorized = await requireDashboardAuth();
  if (unauthorized) return unauthorized;

  try {
    return NextResponse.json(await getSiteContent());
  } catch (error) {
    // Before the migration the editor still opens, on the copy the site is showing.
    if (isMissingTable(error)) return NextResponse.json(DEFAULT_CONTENT);
    return NextResponse.json({ error: "Could not read the site content." }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  const unauthorized = await requireDashboardAuth();
  if (unauthorized) return unauthorized;

  const payload = await request.json().catch(() => null);
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    return NextResponse.json({ error: "Invalid payload." }, { status: 400 });
  }

  try {
    const saved = await saveSiteContent(normalizeContent(payload));
    revalidatePath("/", "layout");
    return NextResponse.json(saved);
  } catch (error) {
    const message = isMissingTable(error)
      ? "The site_content table does not exist yet. Run `npm run db:migrate` once, then save again."
      : "Could not save the site content.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
