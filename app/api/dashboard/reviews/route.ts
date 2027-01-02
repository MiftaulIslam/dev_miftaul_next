import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";

import { requireDashboardAuth } from "@/lib/dashboard/api-auth";
import { createReview, deleteReview, listReviews, updateReview } from "@/lib/dashboard/db";

type ReviewPayload = {
  id?: number;
  clientName?: string;
  clientRole?: string;
  company?: string;
  photo?: string;
  quote?: string;
  featured?: boolean;
};

function normalizeId(value: unknown) {
  const id = Number(value);
  return Number.isFinite(id) ? id : null;
}

function normalizePayload(payload: ReviewPayload) {
  const photo = payload.photo?.trim() ?? "";
  return {
    clientName: payload.clientName?.trim() ?? "",
    clientRole: payload.clientRole?.trim() ?? "",
    company: payload.company?.trim() ?? "",
    // next/image fails the whole page on a host it does not know, so only our own uploads pass.
    photo: /^\/(?!\/)|^https:\/\/[\w-]+\.public\.blob\.vercel-storage\.com\/uploads\//.test(photo) ? photo : "",
    quote: payload.quote?.trim() ?? "",
    featured: Boolean(payload.featured),
  };
}

export async function GET() {
  const unauthorized = await requireDashboardAuth();
  if (unauthorized) return unauthorized;

  const reviews = await listReviews();
  return NextResponse.json(reviews);
}

export async function POST(request: Request) {
  const unauthorized = await requireDashboardAuth();
  if (unauthorized) return unauthorized;

  const payload = (await request.json().catch(() => null)) as ReviewPayload | null;
  if (!payload) {
    return NextResponse.json({ error: "Invalid payload." }, { status: 400 });
  }

  const normalized = normalizePayload(payload);
  if (!normalized.clientName || !normalized.quote) {
    return NextResponse.json(
      { error: "Name and quote are required." },
      { status: 400 },
    );
  }

  const created = await createReview(normalized);
  revalidatePath("/", "layout");
  return NextResponse.json(created);
}

export async function PUT(request: Request) {
  const unauthorized = await requireDashboardAuth();
  if (unauthorized) return unauthorized;

  const payload = (await request.json().catch(() => null)) as ReviewPayload | null;
  const id = normalizeId(payload?.id);
  if (!payload || !id) {
    return NextResponse.json({ error: "id is required." }, { status: 400 });
  }

  const normalized = normalizePayload(payload);
  const updated = await updateReview(id, normalized);
  if (!updated) {
    return NextResponse.json({ error: "Review not found." }, { status: 404 });
  }

  revalidatePath("/", "layout");
  return NextResponse.json(updated);
}

export async function DELETE(request: Request) {
  const unauthorized = await requireDashboardAuth();
  if (unauthorized) return unauthorized;

  const payload = (await request.json().catch(() => null)) as ReviewPayload | null;
  const id = normalizeId(payload?.id);
  if (!id) {
    return NextResponse.json({ error: "id is required." }, { status: 400 });
  }

  await deleteReview(id);
  revalidatePath("/", "layout");
  return NextResponse.json({ success: true });
}

