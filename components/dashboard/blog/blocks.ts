import type { ChainedCommands, Editor } from "@tiptap/core";
import { NodeSelection, TextSelection } from "@tiptap/pm/state";
import {
  Code, Heading2, Heading3, ImageIcon, Info, Lightbulb, List, ListChecks, ListOrdered, Minus, Pilcrow, Play, Quote, Table, TextQuote, TriangleAlert, type LucideIcon,
} from "lucide-react";

export type Block = {
  label: string;
  hint: string;
  icon: LucideIcon;
  /** Other words that find it in the / menu. */
  words?: string;
  /** Either changes the text at the cursor, or asks for a file or an address first. */
  run?: (chain: ChainedCommands) => ChainedCommands;
  ask?: "image" | "video";
};

export const BLOCKS: Block[] = [
  { label: "Text", hint: "A plain paragraph", icon: Pilcrow, words: "paragraph", run: (c) => c.setParagraph() },
  { label: "Heading", hint: "Starts a section", icon: Heading2, words: "h2 title", run: (c) => c.setHeading({ level: 2 }) },
  { label: "Small heading", hint: "Starts a part of a section", icon: Heading3, words: "h3 subheading", run: (c) => c.setHeading({ level: 3 }) },
  { label: "Picture", hint: "Up to 4MB", icon: ImageIcon, words: "image photo upload", ask: "image" },
  { label: "Bullet list", hint: "- and a space does the same", icon: List, words: "ul points", run: (c) => c.toggleBulletList() },
  { label: "Numbered list", hint: "1. and a space does the same", icon: ListOrdered, words: "ol steps", run: (c) => c.toggleOrderedList() },
  { label: "Checklist", hint: "Items with a tick box", icon: ListChecks, words: "todo task", run: (c) => c.toggleTaskList() },
  { label: "Quote", hint: "> and a space does the same", icon: TextQuote, words: "blockquote", run: (c) => c.setBlockquote().updateAttributes("blockquote", { pull: false }) },
  { label: "Large quote", hint: "A line you want noticed", icon: Quote, words: "pull", run: (c) => c.setBlockquote().updateAttributes("blockquote", { pull: true }) },
  { label: "Code", hint: "With colours for the language", icon: Code, words: "snippet pre", run: (c) => c.setCodeBlock() },
  { label: "Table", hint: "3 by 3 to start with", icon: Table, words: "grid rows columns", run: (c) => c.insertTable({ rows: 3, cols: 3, withHeaderRow: true }) },
  { label: "Note", hint: "A box for a side remark", icon: Info, words: "callout info", run: (c) => c.wrapIn("callout", { tone: "note" }) },
  { label: "Tip", hint: "A box for advice", icon: Lightbulb, words: "callout", run: (c) => c.wrapIn("callout", { tone: "tip" }) },
  { label: "Warning", hint: "A box for a risk", icon: TriangleAlert, words: "callout danger", run: (c) => c.wrapIn("callout", { tone: "warning" }) },
  { label: "YouTube video", hint: "Paste the video's address", icon: Play, words: "embed", ask: "video" },
  { label: "Divider", hint: "A line between parts", icon: Minus, words: "separator hr rule", run: (c) => c.setHorizontalRule() },
];

export function findBlocks(query: string) {
  const q = query.toLowerCase();
  return BLOCKS.filter((block) => `${block.label} ${block.words ?? ""}`.toLowerCase().split(" ").some((word) => word.startsWith(q)) || block.label.toLowerCase().startsWith(q));
}

/** The outermost block the cursor is in: its place in the post and its position. */
export function currentBlock(editor: Editor) {
  const { $from } = editor.state.selection;
  const index = $from.index(0);
  const node = editor.state.doc.maybeChild(index);
  return node ? { index, node, pos: $from.posAtIndex(index, 0) } : null;
}

/** Swaps the block with its neighbour and keeps the cursor in it. */
export function moveBlock(editor: Editor, delta: -1 | 1) {
  const block = currentBlock(editor);
  const other = block && editor.state.doc.maybeChild(block.index + delta);
  if (!block || !other) return false;
  const { selection, tr } = editor.state;
  const shift = delta < 0 ? -other.nodeSize : other.nodeSize;
  tr.delete(block.pos, block.pos + block.node.nodeSize).insert(block.pos + shift, block.node);
  tr.setSelection(
    selection instanceof NodeSelection ? NodeSelection.create(tr.doc, selection.from + shift) : TextSelection.create(tr.doc, selection.anchor + shift, selection.head + shift),
  );
  editor.view.dispatch(tr.scrollIntoView());
  return true;
}

/** Moves a block into the gap before block number `gap`, counted before the move. */
export function dropBlock({ state, view }: Editor, from: number, gap: number) {
  const node = state.doc.maybeChild(from);
  if (!node || gap === from || gap === from + 1) return;
  const positions = [0];
  state.doc.forEach((child) => positions.push(positions[positions.length - 1] + child.nodeSize));
  const tr = state.tr.delete(positions[from], positions[from] + node.nodeSize);
  const to = tr.mapping.map(positions[gap]);
  tr.insert(to, node).setSelection(NodeSelection.create(tr.doc, to));
  view.dispatch(tr);
  view.focus();
}

/** Puts a "/" on an empty line under the block, which opens the block menu there. */
export function openMenuAfter(editor: Editor, block: NonNullable<ReturnType<typeof currentBlock>>) {
  const empty = block.node.type.name === "paragraph" && !block.node.content.size;
  const pos = empty ? block.pos : block.pos + block.node.nodeSize;
  const chain = editor.chain();
  if (!empty) chain.insertContentAt(pos, { type: "paragraph" });
  chain.setTextSelection(pos + 1).insertContent("/").focus().run();
}
