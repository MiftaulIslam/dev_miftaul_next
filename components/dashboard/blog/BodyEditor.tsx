"use client";

import { useEffect, useRef, useState } from "react";
import { NodeSelection } from "@tiptap/pm/state";
import { EditorContent, useEditorState, type Editor } from "@tiptap/react";
import { BubbleMenu } from "@tiptap/react/menus";
import {
  ArrowDown, ArrowUp, Bold, Code, GripVertical, Heading2, Heading3, Highlighter, Italic, Link2, List, ListChecks, ListOrdered, Plus, Redo2, Strikethrough, TextQuote, Trash2, Underline, Undo2,
  type LucideIcon,
} from "lucide-react";

import { uploadAsset } from "@/components/dashboard/api";
import { currentBlock, dropBlock, findBlocks, moveBlock, openMenuAfter, type Block } from "@/components/dashboard/blog/blocks";
import { Button } from "@/components/ui/dashboard/Button";
import { Dialog } from "@/components/ui/dashboard/Dialog";
import { Input } from "@/components/ui/dashboard/Input";
import { cn } from "@/lib/cn";
import { CALLOUTS, isSafeLink, youtubeId } from "@/lib/blog/doc";

const LANGUAGES = ["", "bash", "c", "cpp", "csharp", "css", "diff", "go", "graphql", "java", "javascript", "json", "kotlin", "markdown", "php", "python", "ruby", "rust", "sql", "swift", "typescript", "xml", "yaml"];

/** Width and height, so the page keeps the right space while the picture loads. */
async function sizeOf(file: File) {
  try {
    const bitmap = await createImageBitmap(file);
    return { width: bitmap.width, height: bitmap.height };
  } catch {
    return {}; // An SVG has no pixel size.
  }
}

/** Uploads pictures and puts them where the cursor was, even if the writer has moved on since. */
export async function insertPictures(editor: Editor, files: File[], onState: (message: string, failed?: boolean) => void, at = editor.state.selection.from) {
  const $at = editor.state.doc.resolve(at);
  let pos = $at.depth && $at.parent.content.size ? $at.after(1) : at;
  const follow = ({ transaction }: { transaction: { mapping: { map: (pos: number) => number } } }) => {
    pos = transaction.mapping.map(pos);
  };
  editor.on("transaction", follow);
  try {
    for (const file of files) {
      onState(`Uploading ${file.name}…`);
      const [{ url }, size] = await Promise.all([uploadAsset(file), sizeOf(file)]);
      editor.chain().insertContentAt(pos, { type: "image", attrs: { src: url, ...size } }).run();
    }
    onState("");
  } catch (error) {
    onState(error instanceof Error ? error.message : "Upload failed.", true);
  } finally {
    editor.off("transaction", follow);
  }
}

function Tool({ icon: Icon, label, active, ...props }: { icon: LucideIcon; label: string; active?: boolean } & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      aria-pressed={active}
      // Keeps the selection in the text.
      onMouseDown={(e) => e.preventDefault()}
      className={cn(
        "grid size-9 shrink-0 place-items-center rounded-lg transition-colors disabled:opacity-35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-dash-accent/60",
        active ? "bg-dash-accent-soft text-dash-accent" : "text-dash-fg-2 hover:bg-dash-raised hover:text-dash-fg",
      )}
      {...props}
    >
      <Icon className="size-[18px]" aria-hidden />
    </button>
  );
}

const Gap = () => <span aria-hidden className="mx-1 h-5 w-px shrink-0 bg-dash-border" />;

const smallSelect = "h-8 rounded-lg border border-dash-border-strong bg-dash-field px-2 text-[13px] text-dash-fg";

type Ask = { kind: "link" | "video"; value: string; error?: string };

/** The writing area: toolbar, selection menu, / menu and the handles beside each block. */
export default function BodyEditor({ editor, onState }: { editor: Editor; onState: (message: string, failed?: boolean) => void }) {
  const [ask, setAsk] = useState<Ask | null>(null);
  const files = useRef<HTMLInputElement>(null);

  const state = useEditorState({
    editor,
    selector: ({ editor }) => {
      const { selection } = editor.state;
      const { $from, empty } = selection;
      // "/" alone on a line, plus what was typed after it.
      const typed = empty && editor.isFocused && $from.parent.type.name === "paragraph" ? /^\/([a-z0-9 ]{0,20})$/i.exec($from.parent.textContent) : null;
      let menu = null;
      if (typed) {
        const caret = editor.view.coordsAtPos($from.start());
        const box = editor.view.dom.getBoundingClientRect();
        menu = { query: typed[1], left: Math.round(caret.left - box.left), top: Math.round(caret.bottom - box.top), up: caret.bottom + 320 > window.innerHeight };
      }
      const block = currentBlock(editor);
      return {
        menu,
        bold: editor.isActive("bold"), italic: editor.isActive("italic"), underline: editor.isActive("underline"), strike: editor.isActive("strike"),
        code: editor.isActive("code"), highlight: editor.isActive("highlight"), link: editor.isActive("link"),
        h2: editor.isActive("heading", { level: 2 }), h3: editor.isActive("heading", { level: 3 }),
        bullets: editor.isActive("bulletList"), numbers: editor.isActive("orderedList"), tasks: editor.isActive("taskList"),
        quote: editor.isActive("blockquote"), pull: editor.isActive("blockquote", { pull: true }),
        table: editor.isActive("table"),
        language: editor.isActive("codeBlock") ? String(editor.getAttributes("codeBlock").language ?? "") : null,
        tone: editor.isActive("callout") ? String(editor.getAttributes("callout").tone) : null,
        undo: editor.can().undo(), redo: editor.can().redo(),
        first: !block?.index, last: !block || block.index === editor.state.doc.childCount - 1,
      };
    },
  });

  // ------------------------------------------------ the / menu
  const query = state.menu?.query ?? null;
  const [closed, setClosed] = useState<string | null>(null);
  const [pick, setPick] = useState({ query: "", index: 0 });
  const found = query === null || closed === query ? [] : findBlocks(query);
  const index = pick.query === query ? Math.min(pick.index, found.length - 1) : 0;
  const list = useRef<HTMLUListElement>(null);
  useEffect(() => list.current?.children[index]?.scrollIntoView({ block: "nearest" }), [index, query]);

  const add = (block: Block) => {
    const { $from } = editor.state.selection;
    const chain = editor.chain().focus().deleteRange({ from: $from.start(), to: $from.end() });
    (block.run ? block.run(chain) : chain).run();
    if (block.ask === "image") files.current?.click();
    if (block.ask === "video") setAsk({ kind: "video", value: "" });
  };

  const askLink = () => setAsk({ kind: "link", value: String(editor.getAttributes("link").href ?? "") });

  /** Keys for the block menu, links and moving blocks. True when the key is used up. */
  const onKey = (event: React.KeyboardEvent) => {
    if (event.altKey && event.shiftKey && (event.key === "ArrowUp" || event.key === "ArrowDown")) return moveBlock(editor, event.key === "ArrowUp" ? -1 : 1);
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
      askLink();
      return true;
    }
    if (!found.length || query === null) return false;
    if (event.key === "ArrowDown" || event.key === "ArrowUp") setPick({ query, index: (index + (event.key === "ArrowDown" ? 1 : -1) + found.length) % found.length });
    else if (event.key === "Enter" || event.key === "Tab") add(found[index]);
    else if (event.key === "Escape") setClosed(query);
    else return false;
    return true;
  };
  if (closed !== null && query === null) setClosed(null);

  // ------------------------------------------------ links and videos
  const answer = () => {
    if (!ask) return;
    const typed = ask.value.trim();
    if (ask.kind === "video") {
      if (!youtubeId(typed)) return setAsk({ ...ask, error: "This isn't a YouTube video address." });
      editor.chain().focus().setYoutubeVideo({ src: typed }).run();
    } else {
      const chain = editor.chain().focus().extendMarkRange("link");
      const href = /^([a-z]+:|[#/])/i.test(typed) ? typed : typed.includes("@") ? `mailto:${typed}` : `https://${typed}`;
      if (!typed) chain.unsetLink().run();
      else if (!isSafeLink(href)) return setAsk({ ...ask, error: "Use an address that starts with https:// or /." });
      else if (editor.state.selection.empty && !state.link) chain.insertContent({ type: "text", text: typed, marks: [{ type: "link", attrs: { href } }] }).run();
      else chain.setLink({ href }).run();
    }
    setAsk(null);
  };

  // ------------------------------------------------ the handles beside a block
  const area = useRef<HTMLDivElement>(null);
  const [hover, setHover] = useState<{ index: number; top: number } | null>(null);

  const blocksOnScreen = () => [...editor.view.dom.children].filter((child) => !child.matches(".ProseMirror-widget, .ProseMirror-gapcursor")).map((child) => child.getBoundingClientRect());
  const top = () => area.current!.getBoundingClientRect().top;

  const onMove = (event: React.MouseEvent) => {
    const blocks = blocksOnScreen();
    const at = blocks.findIndex((block) => event.clientY <= block.bottom + 8);
    setHover(at < 0 ? null : { index: at, top: blocks[at].top - top() });
  };

  const hovered = () => {
    const { doc } = editor.state;
    const node = hover && doc.maybeChild(hover.index);
    if (!node) return null;
    let pos = 0;
    for (let i = 0; i < hover.index; i++) pos += doc.child(i).nodeSize;
    return { index: hover.index, node, pos };
  };

  // A dragged block lands between two others, whichever gap is nearest to the cursor.
  const dragged = useRef<number | null>(null);
  const [gap, setGap] = useState<{ index: number; top: number } | null>(null);

  const onDragStart = (event: React.DragEvent) => {
    if (!hover) return;
    dragged.current = hover.index;
    event.dataTransfer.effectAllowed = "move";
    event.dataTransfer.setData("text/plain", "");
    event.dataTransfer.setDragImage(editor.view.dom.children[hover.index], 0, 0);
  };
  const onDragOver = (event: React.DragEvent) => {
    if (dragged.current === null) return;
    event.preventDefault();
    event.stopPropagation();
    const blocks = blocksOnScreen();
    const index = blocks.filter((block) => event.clientY > (block.top + block.bottom) / 2).length;
    const before = blocks[index - 1]?.bottom ?? blocks[0].top - 16;
    setGap({ index, top: (before + (blocks[index]?.top ?? before + 16)) / 2 - top() });
  };
  const onDrop = (event: React.DragEvent) => {
    if (dragged.current === null) return;
    event.preventDefault();
    event.stopPropagation();
    if (gap) dropBlock(editor, dragged.current, gap.index);
  };
  const onDragEnd = () => {
    dragged.current = null;
    setGap(null);
    setHover(null);
  };

  const marks = (
    <>
      <Tool icon={Bold} label="Bold" active={state.bold} onClick={() => editor.chain().focus().toggleBold().run()} />
      <Tool icon={Italic} label="Italic" active={state.italic} onClick={() => editor.chain().focus().toggleItalic().run()} />
      <Tool icon={Underline} label="Underline" active={state.underline} onClick={() => editor.chain().focus().toggleUnderline().run()} />
      <Tool icon={Strikethrough} label="Strikethrough" active={state.strike} onClick={() => editor.chain().focus().toggleStrike().run()} />
      <Tool icon={Highlighter} label="Highlight" active={state.highlight} onClick={() => editor.chain().focus().toggleHighlight().run()} />
      <Tool icon={Code} label="Inline code" active={state.code} onClick={() => editor.chain().focus().toggleCode().run()} />
      <Tool icon={Link2} label="Link" active={state.link} onClick={askLink} />
    </>
  );

  return (
    <>
      <div className="sticky top-0 z-20 -mx-4 border-b border-dash-border bg-dash-bg/95 px-3 py-1.5 backdrop-blur sm:-mx-6">
        <div role="toolbar" aria-label="Formatting" className="mx-auto flex max-w-[62rem] items-center gap-0.5 overflow-x-auto [scrollbar-width:none]">
          <Button
            size="sm"
            variant="secondary"
            className="mr-1"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => {
              const block = currentBlock(editor);
              if (block) openMenuAfter(editor, block);
              else editor.chain().focus("end").insertContent("/").run();
            }}
          >
            <Plus />
            Add block
          </Button>
          <Tool icon={Undo2} label="Undo" disabled={!state.undo} onClick={() => editor.chain().focus().undo().run()} />
          <Tool icon={Redo2} label="Redo" disabled={!state.redo} onClick={() => editor.chain().focus().redo().run()} />
          <Gap />
          <Tool icon={Heading2} label="Heading" active={state.h2} onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()} />
          <Tool icon={Heading3} label="Small heading" active={state.h3} onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()} />
          <Gap />
          {marks}
          <Gap />
          <Tool icon={List} label="Bullet list" active={state.bullets} onClick={() => editor.chain().focus().toggleBulletList().run()} />
          <Tool icon={ListOrdered} label="Numbered list" active={state.numbers} onClick={() => editor.chain().focus().toggleOrderedList().run()} />
          <Tool icon={ListChecks} label="Checklist" active={state.tasks} onClick={() => editor.chain().focus().toggleTaskList().run()} />
          <Tool icon={TextQuote} label="Quote" active={state.quote} onClick={() => editor.chain().focus().toggleBlockquote().run()} />
          <Gap />
          <Tool icon={ArrowUp} label="Move block up" disabled={state.first} onClick={() => moveBlock(editor, -1)} />
          <Tool icon={ArrowDown} label="Move block down" disabled={state.last} onClick={() => moveBlock(editor, 1)} />
          <Tool
            icon={Trash2}
            label="Delete block"
            onClick={() => {
              const block = currentBlock(editor);
              if (block) editor.chain().focus().deleteRange({ from: block.pos, to: block.pos + block.node.nodeSize }).run();
            }}
          />
        </div>

        {state.table || state.language !== null || state.tone || state.quote ? (
          <div className="mx-auto mt-1.5 flex max-w-[62rem] flex-wrap items-center gap-1.5 border-t border-dash-border pt-1.5 text-[13px] text-dash-muted">
            {state.table ? (
              <>
                Table:
                {(
                  [
                    ["Add row", "addRowAfter"], ["Add column", "addColumnAfter"], ["Delete row", "deleteRow"], ["Delete column", "deleteColumn"], ["Header row", "toggleHeaderRow"], ["Delete table", "deleteTable"],
                  ] as const
                ).map(([label, command]) => (
                  <Button key={command} size="sm" variant="ghost" onMouseDown={(e) => e.preventDefault()} onClick={() => editor.chain().focus()[command]().run()}>
                    {label}
                  </Button>
                ))}
              </>
            ) : null}
            {state.language !== null ? (
              <label className="flex items-center gap-2">
                Language
                <select value={state.language} onChange={(e) => editor.chain().focus().updateAttributes("codeBlock", { language: e.target.value }).run()} className={smallSelect}>
                  {[...new Set([...LANGUAGES, state.language])].map((language) => <option key={language} value={language}>{language || "plain text"}</option>)}
                </select>
              </label>
            ) : null}
            {state.tone ? (
              <>
                <label className="flex items-center gap-2">
                  Box
                  <select value={state.tone} onChange={(e) => editor.chain().focus().updateAttributes("callout", { tone: e.target.value }).run()} className={cn(smallSelect, "capitalize")}>
                    {CALLOUTS.map((tone) => <option key={tone} value={tone}>{tone}</option>)}
                  </select>
                </label>
                <Button size="sm" variant="ghost" onClick={() => editor.chain().focus().lift("callout").run()}>Remove the box</Button>
              </>
            ) : null}
            {state.quote ? (
              <Button size="sm" variant="ghost" aria-pressed={state.pull} onClick={() => editor.chain().focus().updateAttributes("blockquote", { pull: !state.pull }).run()}>
                {state.pull ? "Make the quote normal" : "Make the quote large"}
              </Button>
            ) : null}
          </div>
        ) : null}
      </div>

      <div ref={area} className="relative pb-40 pt-8" onMouseMove={onMove} onMouseLeave={() => setHover(null)} onDragOverCapture={onDragOver} onDropCapture={onDrop} onDragEnd={onDragEnd}>
        {gap ? <div aria-hidden className="pointer-events-none absolute inset-x-0 z-10 mx-auto h-0.5 max-w-[45rem] rounded-full bg-dash-accent" style={{ top: gap.top }} /> : null}
        {hover ? (
          <div className="absolute left-0 z-10 flex max-lg:hidden xl:left-[max(0px,calc(50%-27rem))]" style={{ top: hover.top }}>
            <button
              type="button"
              aria-label="Add a block below"
              title="Add a block below"
              onClick={() => {
                const block = hovered();
                if (block) openMenuAfter(editor, block);
              }}
              className="grid h-8 w-7 place-items-center rounded-md text-dash-muted hover:bg-dash-raised hover:text-dash-fg"
            >
              <Plus className="size-4" aria-hidden />
            </button>
            <span draggable onDragStart={onDragStart} title="Drag to move" data-grip className="grid h-8 w-6 cursor-grab place-items-center rounded-md text-dash-muted hover:bg-dash-raised hover:text-dash-fg active:cursor-grabbing">
              <GripVertical className="size-4" aria-hidden />
            </span>
          </div>
        ) : null}

        <div className="relative">
          <EditorContent
            editor={editor}
            // Before the editor sees the key.
            onKeyDownCapture={(event) => {
              if (!onKey(event)) return;
              event.preventDefault();
              event.stopPropagation();
            }}
          />

          {state.menu && found.length ? (
            <ul
              ref={list}
              role="listbox"
              aria-label="Blocks"
              className="absolute z-30 max-h-72 w-72 max-w-full overflow-y-auto rounded-xl border border-dash-border-strong bg-dash-surface p-1.5 shadow-2xl"
              style={{ left: `min(${state.menu.left}px, calc(100% - 18rem))`, ...(state.menu.up ? { top: state.menu.top - 32, translate: "0 -100%" } : { top: state.menu.top + 6 }) }}
            >
              {found.map((block, i) => (
                <li key={block.label} role="option" aria-selected={i === index}>
                  <button
                    type="button"
                    tabIndex={-1}
                    onMouseDown={(e) => e.preventDefault()}
                    onMouseMove={() => i !== index && setPick({ query: query ?? "", index: i })}
                    onClick={() => add(block)}
                    className={cn("flex w-full items-center gap-3 rounded-lg px-2.5 py-2 text-left", i === index && "bg-dash-raised")}
                  >
                    <block.icon className="size-[18px] shrink-0 text-dash-accent" aria-hidden />
                    <span>
                      <span className="block text-sm font-medium text-dash-fg">{block.label}</span>
                      <span className="block text-xs text-dash-muted">{block.hint}</span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          ) : null}
        </div>

        <BubbleMenu
          editor={editor}
          shouldShow={({ editor, from, to }) => from !== to && editor.isEditable && !editor.isActive("codeBlock") && !(editor.state.selection instanceof NodeSelection)}
          className="z-30 flex rounded-xl border border-dash-border-strong bg-dash-surface p-1 shadow-2xl max-sm:hidden"
        >
          {marks}
          <Gap />
          <Tool icon={Heading2} label="Heading" active={state.h2} onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()} />
          <Tool icon={TextQuote} label="Quote" active={state.quote} onClick={() => editor.chain().focus().toggleBlockquote().run()} />
        </BubbleMenu>
      </div>

      <input
        ref={files}
        type="file"
        multiple
        hidden
        data-body-pictures
        accept="image/jpeg,image/png,image/webp,image/gif,image/svg+xml"
        onChange={(e) => {
          const picked = [...(e.target.files ?? [])];
          e.target.value = "";
          if (picked.length) void insertPictures(editor, picked, onState);
        }}
      />

      <Dialog open={Boolean(ask)} onClose={() => setAsk(null)} title={ask?.kind === "video" ? "Add a YouTube video" : "Link"} size="sm">
        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            e.stopPropagation();
            answer();
          }}
        >
          <Input
            autoFocus
            label={ask?.kind === "video" ? "Video address" : "Address"}
            placeholder={ask?.kind === "video" ? "https://www.youtube.com/watch?v=…" : "https://… or /work/qrezy"}
            value={ask?.value ?? ""}
            error={ask?.error}
            hint={ask?.kind === "link" ? "Leave it empty to remove the link." : undefined}
            onChange={(e) => ask && setAsk({ kind: ask.kind, value: e.target.value })}
          />
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setAsk(null)}>Cancel</Button>
            <Button type="submit">{ask?.kind === "video" ? "Add video" : "Save link"}</Button>
          </div>
        </form>
      </Dialog>
    </>
  );
}
