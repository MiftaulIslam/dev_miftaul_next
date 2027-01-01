import { NextResponse } from "next/server";
import chromium from "@sparticuz/chromium";
import puppeteer from "puppeteer";

import { renderResumeHtml } from "@/lib/resume/render-html";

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

export async function GET(request: Request) {
  const download = new URL(request.url).searchParams.get("download") === "1";
  let browser: Awaited<ReturnType<typeof launch>> | null = null;

  try {
    browser = await launch();

    const page = await browser.newPage();
    await page.setContent(renderResumeHtml(), { waitUntil: "load" });

    const pdf = await page.pdf({
      format: "A4",
      printBackground: true,
      scale: 0.86,
      margin: { top: "12mm", right: "14mm", bottom: "12mm", left: "14mm" },
    });

    return new NextResponse(Buffer.from(pdf), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `${download ? "attachment" : "inline"}; filename="Miftaul_Islam_Shuvro_Resume.pdf"`,
        // The resume only changes with a deploy, which clears the CDN: one Chrome launch serves everyone.
        "Cache-Control": "public, max-age=0, s-maxage=86400",
      },
    });
  } catch (error) {
    console.error("Failed to generate resume PDF:", error);
    // The visitor still gets a resume: the last exported copy.
    return NextResponse.redirect(new URL("/miftaul.pdf", request.url), 307);
  } finally {
    if (browser) {
      await browser.close();
    }
  }
}
