import { NextResponse } from "next/server";
import chromium from "@sparticuz/chromium";
import puppeteer from "puppeteer";

import { pageSize, PRINT_SCALE } from "@/components/resume/CvDocument";
import { requireDashboardAuth } from "@/lib/dashboard/api-auth";
import { normalizeCv, normalizeRoles, type CvData, type CvRole } from "@/lib/resume/cv";
import { loadLiveCv } from "@/lib/resume/load";
import { renderCvHtml } from "@/lib/resume/render-html";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
/** A cold start unpacks Chrome before it can print. */
export const maxDuration = 60;

/**
 * Vercel has no Chrome, so there the packaged build is used. Its major version
 * must match the one Puppeteer expects: upgrade the two packages together.
 */
async function launch() {
  if (!process.env.VERCEL) {
    return puppeteer.launch({ headless: true, args: ["--no-sandbox", "--disable-setuid-sandbox"] });
  }
  return puppeteer.launch({
    args: puppeteer.defaultArgs({ args: chromium.args, headless: "shell" }),
    executablePath: await chromium.executablePath(),
    headless: "shell",
  });
}

async function printCv(cv: CvData, roles: CvRole[], origin: string) {
  const browser = await launch();
  try {
    const page = await browser.newPage();
    // JPEG goes into a PDF as it is; WebP would be stored uncompressed.
    await page.setExtraHTTPHeaders({ Accept: "image/jpeg,image/png,text/css,*/*;q=0.1" });
    await page.setContent(await renderCvHtml(cv, roles, origin), { waitUntil: "load" });
    await page.evaluate(() => document.fonts.ready.then(() => undefined));
    const { mm } = pageSize(cv.style);
    const pdf = await page.pdf({
      width: `${mm.width}mm`,
      height: `${mm.height}mm`,
      printBackground: true,
      scale: PRINT_SCALE,
      margin: { top: `${mm.y}mm`, right: `${mm.x}mm`, bottom: `${mm.y}mm`, left: `${mm.x}mm` },
    });
    return Buffer.from(pdf);
  } finally {
    await browser.close();
  }
}

/** A draft from the dashboard's CV editor, printed without saving it. */
export async function POST(request: Request) {
  const unauthorized = await requireDashboardAuth();
  if (unauthorized) return unauthorized;

  const payload = await request.json().catch(() => null);
  const cv = normalizeCv(payload?.data);
  if (!cv || !Array.isArray(payload.roles)) return NextResponse.json({ error: "Invalid payload." }, { status: 400 });
  try {
    return new NextResponse(await printCv(cv, normalizeRoles(payload.roles), new URL(request.url).origin), {
      headers: { "Content-Type": "application/pdf", "Cache-Control": "no-store" },
    });
  } catch (error) {
    console.error("Failed to print the CV draft:", error);
    return NextResponse.json({ error: "Could not make the PDF." }, { status: 500 });
  }
}

export async function GET(request: Request) {
  const { origin, searchParams } = new URL(request.url);
  const download = searchParams.get("download") === "1";

  try {
    const { cv, roles } = await loadLiveCv();
    return new NextResponse(await printCv(cv, roles, origin), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `${download ? "attachment" : "inline"}; filename="Miftaul_Islam_Shuvro_Resume.pdf"`,
        // One Chrome launch serves everyone for an hour. /resume links here with the CV's version, so an edit gets a new address.
        "Cache-Control": "public, max-age=0, s-maxage=3600, stale-while-revalidate=60",
      },
    });
  } catch (error) {
    console.error("Failed to generate resume PDF:", error);
    // The visitor still gets a resume: the last exported copy.
    return NextResponse.redirect(new URL("/miftaul.pdf", request.url), 307);
  }
}
