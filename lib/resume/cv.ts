/**
 * A CV is a list of blocks plus its look. The dashboard editor, /resume and the PDF
 * all draw the same document with components/resume/CvDocument.tsx.
 */

/** Every block type with the fields it has. A field's own shape decides its control in the editor. */
export const BLOCK_SHAPES = {
  header: {
    name: "",
    title: "",
    photo: "",
    align: "left",
    details: [] as { text: string; link: string }[],
    links: [] as { text: string; link: string }[],
    note: "",
  },
  text: { heading: "", text: "" },
  skills: { heading: "", rows: [] as { label: string; value: string }[] },
  tags: { heading: "", tags: [] as string[] },
  levels: { heading: "", levels: [] as { label: string; level: number }[] },
  /** The jobs come from the Experience records the website shows, so the two can't disagree. */
  experience: { heading: "", bold: false, hidden: [] as number[], companyLinks: [] as { company: string; link: string }[] },
  entries: {
    heading: "",
    entries: [] as { title: string; link: string; suffix: string; date: string; subtitle: string; bullets: string[] }[],
  },
  education: {
    heading: "",
    large: true,
    schools: [] as { degree: string; major: string; institute: string; date: string; text: string }[],
  },
  records: { heading: "", records: [] as { title: string; detail: string; date: string; link: string }[] },
  list: { heading: "", bullets: [] as string[] },
  stats: { heading: "", stats: [] as { value: string; label: string }[] },
  quote: { heading: "", text: "", author: "" },
  image: { image: "", width: 30, align: "left" },
  divider: { line: "solid" },
  spacer: { height: 24 },
  pagebreak: {},
  columns: { split: "1:2", left: [] as unknown[], right: [] as unknown[] },
};

type Shapes = typeof BLOCK_SHAPES;
export type BlockType = keyof Shapes;
export type CvBlock =
  | { [T in Exclude<BlockType, "columns">]: { id: string; type: T } & Shapes[T] }[Exclude<BlockType, "columns">]
  | { id: string; type: "columns"; split: string; left: CvBlock[]; right: CvBlock[] };

/** What "Add" puts in each list. */
export const CV_BLANKS: Record<string, unknown> = {
  details: { text: "", link: "" },
  links: { text: "", link: "" },
  rows: { label: "", value: "" },
  tags: "",
  levels: { label: "", level: 3 },
  hidden: 0,
  companyLinks: { company: "", link: "" },
  entries: { title: "", link: "", suffix: "", date: "", subtitle: "", bullets: [] },
  schools: { degree: "", major: "", institute: "", date: "", text: "" },
  records: { title: "", detail: "", date: "", link: "" },
  bullets: "",
  stats: { value: "", label: "" },
};

/** Fields with a fixed set of values. */
export const CV_OPTIONS: Record<string, string[]> = {
  align: ["left", "center", "right"],
  line: ["solid", "dashed", "dotted", "thick"],
  split: ["1:2", "2:3", "1:1", "3:2", "2:1"],
  paper: ["A4", "Letter"],
  margins: ["narrow", "normal", "wide"],
  headings: ["plain", "underline", "capitals"],
  font: ["Arial", "Inter", "Roboto", "Source Serif 4", "Lora", "Merriweather"],
};

const LIMITS: Record<string, [number, number]> = { level: [1, 5], width: [5, 100], height: [4, 400], textSize: [75, 125], spacing: [50, 200] };

export const DEFAULT_STYLE = {
  accent: "#365fa9",
  font: "Arial",
  headings: "plain",
  textSize: 100,
  spacing: 100,
  paper: "A4",
  margins: "normal",
};
export type CvStyle = typeof DEFAULT_STYLE;
export type CvData = { style: CvStyle; blocks: CvBlock[] };
/** The part of an Experience record a CV shows and edits. */
export type CvRole = { id: number; title: string; company: string; location: string; duration: string; type: string; description: string[] };
/** Where the job was. Empty when it only repeats the type, as "Remote, Global" does for a remote job. */
export const rolePlace = ({ location, type }: Pick<CvRole, "location" | "type">) => (type && location.split(",")[0].trim() === type ? "" : location);
export type CvRecord = { id: number; name: string; live: boolean; updatedAt: string; data: CvData };

const isObject = (value: unknown): value is Record<string, unknown> => Boolean(value) && typeof value === "object" && !Array.isArray(value);

/** `value` in the form of `shape`: missing and wrong-typed fields take the shape's own value, unknown ones drop. */
function fill(shape: unknown, value: unknown, key = ""): unknown {
  if (Array.isArray(shape)) return Array.isArray(value) ? value.slice(0, 200).map((item) => fill(CV_BLANKS[key], item)) : shape;
  if (isObject(shape)) {
    const source = isObject(value) ? value : {};
    return Object.fromEntries(Object.entries(shape).map(([name, entry]) => [name, fill(entry, source[name], name)]));
  }
  if (typeof shape === "number") {
    const number = typeof value === "number" && Number.isFinite(value) ? value : shape;
    const [low, high] = LIMITS[key] ?? [-Infinity, Infinity];
    return Math.min(high, Math.max(low, number));
  }
  if (typeof value !== typeof shape) return shape;
  if (CV_OPTIONS[key] && !CV_OPTIONS[key].includes(value as string)) return shape;
  return value;
}

function fillBlocks(value: unknown, seen: Set<string>, nested = false): CvBlock[] {
  return (Array.isArray(value) ? value : []).flatMap((item): CvBlock[] => {
    if (!isObject(item) || !Object.hasOwn(BLOCK_SHAPES, String(item.type))) return [];
    const type = item.type as BlockType;
    if (nested && type === "columns") return [];
    const id = typeof item.id === "string" && /^[\w-]{1,64}$/.test(item.id) && !seen.has(item.id) ? item.id : newId();
    seen.add(id);
    if (type === "columns") {
      const { split } = fill({ split: BLOCK_SHAPES.columns.split }, item) as { split: string };
      return [{ id, type, split, left: fillBlocks(item.left, seen, true), right: fillBlocks(item.right, seen, true) }];
    }
    return [{ id, type, ...(fill(BLOCK_SHAPES[type], item) as object) } as CvBlock];
  });
}

/** A saved or posted document, made safe to draw. null when it is not a CV at all. */
export function normalizeCv(value: unknown): CvData | null {
  if (!isObject(value) || !Array.isArray(value.blocks)) return null;
  const style = fill(DEFAULT_STYLE, value.style) as CvStyle;
  if (!/^#[0-9a-f]{6}$/i.test(style.accent)) style.accent = DEFAULT_STYLE.accent;
  return { style, blocks: fillBlocks(value.blocks, new Set()) };
}

/** Jobs from the editor: trimmed, with empty bullets removed. */
export function normalizeRoles(value: unknown[]): CvRole[] {
  const text = (entry: unknown) => (typeof entry === "string" ? entry.trim() : "");
  return value.filter(isObject).map((role) => ({
    id: Number.isInteger(role.id) ? (role.id as number) : 0,
    title: text(role.title),
    company: text(role.company),
    location: text(role.location),
    duration: text(role.duration),
    type: text(role.type),
    description: (Array.isArray(role.description) ? role.description : []).map(text).filter(Boolean),
  }));
}

export const newId = () => crypto.randomUUID() as string;

/** A block with its defaults, ready to place. */
export function makeBlock(type: BlockType, fields: object = {}): CvBlock {
  return fillBlocks([{ ...fields, type }], new Set())[0];
}

// ── Moving blocks ───────────────────────────────────────────────────────────
// A place is a container and an index in it. The containers are "root" and the two
// sides of each columns block: "<id>:left" and "<id>:right".

export type Place = { container: string; index: number };

const SIDES = ["left", "right"] as const;

/** Runs `change` on one container's list. */
function editList(blocks: CvBlock[], container: string, change: (list: CvBlock[]) => CvBlock[]): CvBlock[] {
  if (container === "root") return change(blocks);
  const [id, side] = container.split(":") as [string, (typeof SIDES)[number]];
  return blocks.map((block) => (block.id === id && block.type === "columns" ? { ...block, [side]: change(block[side]) } : block));
}

export function findBlock(blocks: CvBlock[], id: string, container = "root"): (Place & { block: CvBlock }) | null {
  for (const [index, block] of blocks.entries()) {
    if (block.id === id) return { container, index, block };
    if (block.type !== "columns") continue;
    for (const side of SIDES) {
      const found = findBlock(block[side], id, `${block.id}:${side}`);
      if (found) return found;
    }
  }
  return null;
}

export const updateBlock = (blocks: CvBlock[], next: CvBlock) => {
  const at = findBlock(blocks, next.id);
  return at ? editList(blocks, at.container, (list) => list.map((block) => (block.id === next.id ? next : block))) : blocks;
};

export const removeBlock = (blocks: CvBlock[], id: string) => {
  const at = findBlock(blocks, id);
  return at ? editList(blocks, at.container, (list) => list.filter((block) => block.id !== id)) : blocks;
};

/** Columns never go inside columns. */
export const canPlace = (block: CvBlock, container: string) => block.type !== "columns" || container === "root";

export const insertBlock = (blocks: CvBlock[], block: CvBlock, { container, index }: Place) =>
  canPlace(block, container) ? editList(blocks, container, (list) => list.toSpliced(index, 0, block)) : blocks;

/** `to` is counted while the block is still in its old place, as the pointer sees it. */
export function moveBlock(blocks: CvBlock[], id: string, to: Place): CvBlock[] {
  const from = findBlock(blocks, id);
  if (!from || !canPlace(from.block, to.container) || to.container.startsWith(`${id}:`)) return blocks;
  const index = to.container === from.container && from.index < to.index ? to.index - 1 : to.index;
  if (to.container === from.container && index === from.index) return blocks;
  return insertBlock(removeBlock(blocks, id), from.block, { container: to.container, index });
}

/** One place up or down in reading order, which passes through the columns. */
export function stepBlock(blocks: CvBlock[], id: string, delta: -1 | 1): CvBlock[] {
  const from = findBlock(blocks, id);
  if (!from) return blocks;
  const rest = removeBlock(blocks, id);
  const places: Place[] = [];
  const walk = (list: CvBlock[], container: string) => {
    for (let index = 0; index <= list.length; index++) {
      places.push({ container, index });
      const block = list[index];
      if (block?.type === "columns" && from.block.type !== "columns") SIDES.forEach((side) => walk(block[side], `${block.id}:${side}`));
    }
  };
  walk(rest, "root");
  const next = places[places.findIndex((place) => place.container === from.container && place.index === from.index) + delta];
  return next ? insertBlock(rest, from.block, next) : blocks;
}

/** The same content with new ids, for a duplicate. */
export function copyBlock(block: CvBlock): CvBlock {
  return block.type === "columns"
    ? { ...block, id: newId(), left: block.left.map(copyBlock), right: block.right.map(copyBlock) }
    : { ...structuredClone(block), id: newId() };
}

/** Short facts move to a narrow left column; the rest stays on the right. */
export function toTwoColumns(blocks: CvBlock[]): CvBlock[] {
  const flat = blocks.flatMap((block) => (block.type === "columns" ? [...block.left, ...block.right] : [block]));
  const header: CvBlock[] = flat.filter((block) => block.type === "header");
  const side = flat.filter((block) => ["skills", "tags", "levels", "education", "records", "image"].includes(block.type));
  const main = flat.filter((block) => !header.includes(block) && !side.includes(block));
  return [...header, { id: newId(), type: "columns", split: "1:2", left: side, right: main }];
}
