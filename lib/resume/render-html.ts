import { createElement } from "react";

import CvDocument, { fontHref } from "@/components/resume/CvDocument";
import type { CvBlock, CvData, CvRole } from "@/lib/resume/cv";

/**
 * A print-size copy of a picture. Chrome stores the original in the PDF, and Vercel
 * refuses a response over 4.5MB. Only what next/image accepts goes through it.
 */
const smaller = (src: string, width: number) =>
  (/^\/(?!\/)/.test(src) || /^https:\/\/[\w-]+\.public\.blob\.vercel-storage\.com\/uploads\//.test(src)) && !/\.(svg|gif)$/i.test(src)
    ? `/_next/image?url=${encodeURIComponent(src)}&w=${width}&q=75`
    : src;

const withSmallPictures = (blocks: CvBlock[]): CvBlock[] =>
  blocks.map((block) => {
    if (block.type === "header") return { ...block, photo: smaller(block.photo, 640) };
    if (block.type === "image") return { ...block, image: smaller(block.image, 1200) };
    if (block.type === "columns") return { ...block, left: withSmallPictures(block.left), right: withSmallPictures(block.right) };
    return block;
  });

/** The page Chrome prints. `origin` resolves on-site images. */
export async function renderCvHtml(cv: CvData, roles: CvRole[], origin: string) {
  // Next refuses a static import of this module in the app directory.
  const { renderToStaticMarkup } = await import("react-dom/server");
  // Vercel has no Arial and would print Open Sans. Arimo has the same letter widths, so lines break as in the editor.
  const arial = cv.style.font === "Arial";
  const font = arial ? "https://fonts.googleapis.com/css2?family=Arimo:wght@400;600;700&display=swap" : fontHref(cv.style);
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Resume</title><base href="${origin}/">${
    font ? `<link rel="stylesheet" href="${font.replaceAll("&", "&amp;")}">` : ""
  }<style>body{margin:0}${arial ? "body .cv{font-family:Arimo,Arial,sans-serif}" : ""}</style></head><body>${renderToStaticMarkup(createElement(CvDocument, { cv: { ...cv, blocks: withSmallPictures(cv.blocks) }, roles }))}</body></html>`;
}
