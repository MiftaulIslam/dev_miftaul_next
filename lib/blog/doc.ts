/**
 * A blog post's body, as the editor saves it. Everything that reaches the page
 * goes through `cleanDoc`, so the article can trust node types, links and images.
 */
export type Mark = { type: string; attrs?: Record<string, string> };
export type Node = { type: string; attrs?: Record<string, string | number | boolean>; content?: Node[]; marks?: Mark[]; text?: string };
export type Doc = { type: "doc"; content: Node[] };

/** next/image fails the whole page on a host it does not know, so only our own pictures pass. */
export const isOwnImage = (src: unknown): src is string =>
  typeof src === "string" && /^\/(?![/\\])|^https:\/\/[\w-]+\.public\.blob\.vercel-storage\.com\/uploads\//.test(src);

export const isSafeLink = (href: unknown): href is string =>
  typeof href === "string" && /^(https?:\/\/|mailto:|tel:|#|\/(?![/\\]))/i.test(href.trim());

export function youtubeId(url: unknown) {
  return /(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/))([\w-]{11})(?![\w-])/.exec(String(url))?.[1] ?? "";
}

export const CALLOUTS = ["note", "tip", "warning"];
export const IMAGE_SIZES = ["normal", "wide", "full"];

const SIMPLE = new Set([
  "paragraph", "hardBreak", "horizontalRule", "bulletList", "listItem", "taskList", "table", "tableRow",
]);
const PLAIN_MARKS = new Set(["bold", "italic", "underline", "strike", "code", "highlight"]);

const oneOf = (value: unknown, allowed: string[]) => (allowed.includes(String(value)) ? String(value) : allowed[0]);
const int = (value: unknown, min: number, max: number) => Math.min(max, Math.max(min, Math.round(Number(value)) || min));
const str = (value: unknown, max = 500) => (typeof value === "string" ? value.slice(0, max) : "");

/** The attributes a node keeps, or null when the node can't be shown. */
function attrsOf(type: string, raw: Record<string, unknown>): Node["attrs"] | null | undefined {
  if (SIMPLE.has(type)) return undefined;
  switch (type) {
    case "heading": return { level: int(raw.level, 2, 3) };
    case "blockquote": return { pull: raw.pull === true };
    case "orderedList": return { start: int(raw.start, 1, 9999) };
    case "taskItem": return { checked: raw.checked === true };
    case "codeBlock": return { language: str(raw.language, 30).replace(/[^\w+#-]/g, "") };
    case "callout": return { tone: oneOf(raw.tone, CALLOUTS) };
    case "tableCell":
    case "tableHeader": return { colspan: int(raw.colspan, 1, 20), rowspan: int(raw.rowspan, 1, 100) };
    case "image": return isOwnImage(raw.src)
      ? { src: raw.src, alt: str(raw.alt), caption: str(raw.caption), size: oneOf(raw.size, IMAGE_SIZES), width: int(raw.width, 0, 20000), height: int(raw.height, 0, 20000) }
      : null;
    case "youtube": {
      const id = youtubeId(raw.src);
      return id ? { src: `https://www.youtube.com/watch?v=${id}` } : null;
    }
    default: return null;
  }
}

function cleanMarks(marks: unknown): Mark[] {
  if (!Array.isArray(marks)) return [];
  return marks.flatMap((mark): Mark[] => {
    if (PLAIN_MARKS.has(mark?.type)) return [{ type: mark.type }];
    if (mark?.type === "link" && isSafeLink(mark.attrs?.href)) return [{ type: "link", attrs: { href: mark.attrs.href.trim() } }];
    return [];
  });
}

function cleanNode(raw: unknown, depth: number): Node | null {
  if (!raw || typeof raw !== "object" || depth > 20) return null;
  const node = raw as Record<string, unknown>;
  const type = String(node.type);
  if (type === "text") {
    if (typeof node.text !== "string" || !node.text) return null;
    const marks = cleanMarks(node.marks);
    return marks.length ? { type, text: node.text, marks } : { type, text: node.text };
  }
  const attrs = attrsOf(type, (node.attrs ?? {}) as Record<string, unknown>);
  if (attrs === null) return null;
  const content = Array.isArray(node.content) ? node.content.flatMap((child) => cleanNode(child, depth + 1) ?? []) : [];
  return { type, ...(attrs && { attrs }), ...(content.length && { content }) };
}

export function cleanDoc(raw: unknown): Doc {
  const content = (raw as Doc | null)?.content;
  return { type: "doc", content: Array.isArray(content) ? content.flatMap((node) => cleanNode(node, 0) ?? []) : [] };
}

/** Posts from before the editor are plain text. */
export const docFromText = (text: string): Doc => ({
  type: "doc",
  content: text.split(/\n{2,}/).map((part) => part.trim()).filter(Boolean).map((part) => ({ type: "paragraph", content: [{ type: "text", text: part }] })),
});

export function nodeText(node: Node | Doc): string {
  if ("text" in node && node.text) return node.text;
  const inline = (node.content ?? []).some((child) => child.type === "text");
  return (node.content ?? []).map(nodeText).filter(Boolean).join(inline ? "" : "\n");
}

export const wordCount = (text: string) => text.split(/\s+/).filter(Boolean).length;
export const readingMinutes = (words: number) => Math.max(1, Math.round(words / 220));

/** Section headings with the ids the article gives them. Two with the same text get different ids. */
export function headingsOf(doc: Doc) {
  const seen = new Map<string, number>();
  return doc.content
    .filter((node) => node.type === "heading")
    .map((node) => {
      const text = nodeText(node).trim();
      const base = text.toLowerCase().replace(/[^\p{L}\p{M}\p{N}]+/gu, "-").replace(/^-|-$/g, "") || "section";
      const count = (seen.get(base) ?? 0) + 1;
      seen.set(base, count);
      return { node, text, level: Number(node.attrs?.level), id: count > 1 ? `${base}-${count}` : base };
    });
}
