"use client";

import { Extension, Node } from "@tiptap/core";
import { CodeBlockLowlight } from "@tiptap/extension-code-block-lowlight";
import { Highlight } from "@tiptap/extension-highlight";
import { Image } from "@tiptap/extension-image";
import { TaskItem, TaskList } from "@tiptap/extension-list";
import { TableKit } from "@tiptap/extension-table";
import { Youtube } from "@tiptap/extension-youtube";
import { Placeholder } from "@tiptap/extensions";
import { NodeViewWrapper, ReactNodeViewRenderer, type ReactNodeViewProps } from "@tiptap/react";
import { StarterKit } from "@tiptap/starter-kit";
import { common, createLowlight } from "lowlight";

import { cn } from "@/lib/cn";
import { IMAGE_SIZES, isOwnImage } from "@/lib/blog/doc";

/** A picture with its caption, its description and its width, edited where it stands. */
function PictureView({ node, updateAttributes, selected }: ReactNodeViewProps) {
  const { src, alt, caption, size } = node.attrs as Record<string, string>;
  const field = "w-full rounded-md border border-transparent bg-transparent px-2 py-1 text-center text-sm text-ink-2 placeholder:text-ink-3 hover:border-line focus:border-accent focus:outline-none";
  return (
    <NodeViewWrapper as="figure" data-size={size} className={cn("group/picture relative", selected && "rounded-xl outline-2 outline-offset-4 outline-accent")}>
      {/* eslint-disable-next-line @next/next/no-img-element -- the editor shows the file as uploaded */}
      <img src={src} alt={alt} data-drag-handle draggable />
      <div className={cn("absolute right-3 top-3 flex gap-0.5 rounded-lg border border-line bg-card p-1 shadow-lg transition-opacity", selected ? "opacity-100" : "opacity-0 group-hover/picture:opacity-100 focus-within:opacity-100")}>
        {IMAGE_SIZES.map((option) => (
          <button
            key={option}
            type="button"
            aria-pressed={size === option}
            onClick={() => updateAttributes({ size: option })}
            className={cn("h-7 rounded-md px-2.5 text-xs font-medium capitalize", size === option ? "bg-accent text-page" : "text-ink-2 hover:bg-tint")}
          >
            {option}
          </button>
        ))}
      </div>
      <figcaption>
        <input value={caption} onChange={(e) => updateAttributes({ caption: e.target.value })} placeholder="Caption (optional)" aria-label="Picture caption" className={field} />
        <input value={alt ?? ""} onChange={(e) => updateAttributes({ alt: e.target.value })} placeholder="Describe the picture for people who can't see it" aria-label="Picture description" className={cn(field, "text-xs")} />
      </figcaption>
    </NodeViewWrapper>
  );
}

const Picture = Image.extend({
  addAttributes() {
    return { ...this.parent?.(), alt: { default: "" }, caption: { default: "" }, size: { default: "normal" } };
  },
  // A picture pasted from another site would be dropped on save, so it never gets in.
  parseHTML: () => [{ tag: "img[src]", getAttrs: (element) => (isOwnImage(element.getAttribute("src")) ? null : false) }],
  addInputRules: () => [],
  addNodeView: () => ReactNodeViewRenderer(PictureView),
});

const Callout = Node.create({
  name: "callout",
  group: "block",
  content: "(paragraph | bulletList | orderedList)+",
  defining: true,
  addAttributes: () => ({
    tone: { default: "note", parseHTML: (element) => element.dataset.callout, renderHTML: ({ tone }) => ({ "data-callout": tone }) },
  }),
  parseHTML: () => [{ tag: "aside[data-callout]" }],
  renderHTML: ({ HTMLAttributes }) => ["aside", HTMLAttributes, 0],
});

/** A quote has a second, larger style. */
const PullQuote = Extension.create({
  name: "pullQuote",
  addGlobalAttributes: () => [
    {
      types: ["blockquote"],
      attributes: { pull: { default: false, parseHTML: (element) => element.dataset.pull === "true", renderHTML: ({ pull }) => (pull ? { "data-pull": "true" } : {}) } },
    },
  ],
});

export const extensions = [
  StarterKit.configure({
    heading: { levels: [2, 3] },
    codeBlock: false,
    link: { openOnClick: false, defaultProtocol: "https" },
  }),
  CodeBlockLowlight.configure({ lowlight: createLowlight(common) }),
  Highlight,
  TaskList,
  TaskItem.configure({ nested: true }),
  TableKit,
  Youtube.configure({ nocookie: true }),
  Picture,
  Callout,
  PullQuote,
  Placeholder.configure({ placeholder: ({ node }) => (node.type.name === "heading" ? "Heading" : node.type.name === "paragraph" ? "Write here, or type / to add a block" : "") }),
];
