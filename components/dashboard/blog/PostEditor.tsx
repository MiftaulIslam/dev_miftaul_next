"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useEditor } from "@tiptap/react";
import { ArrowLeft, Check, Eye, ImagePlus, Settings2 } from "lucide-react";

import { requestJson, uploadAsset } from "@/components/dashboard/api";
import BodyEditor, { insertPictures } from "@/components/dashboard/blog/BodyEditor";
import { extensions } from "@/components/dashboard/blog/extensions";
import { Alert } from "@/components/ui/dashboard/Alert";
import { Badge } from "@/components/ui/dashboard/Badge";
import { Button } from "@/components/ui/dashboard/Button";
import { Dialog } from "@/components/ui/dashboard/Dialog";
import { Input } from "@/components/ui/dashboard/Input";
import { Textarea } from "@/components/ui/dashboard/Textarea";
import { readingMinutes, wordCount, type Doc } from "@/lib/blog/doc";
import { slugifyTitle } from "@/lib/dashboard/slugify";
import type { BlogRecord } from "@/lib/dashboard/types";

type Meta = Omit<BlogRecord, "id" | "body" | "content" | "updatedAt" | "tags"> & { tags: string };

const BLANK: Meta = { title: "", slug: "", excerpt: "", cover: "", coverAlt: "", tags: "", seoTitle: "", seoDescription: "", published: false, publishedAt: "" };

const metaOf = ({ title, slug, excerpt, cover, coverAlt, tags, seoTitle, seoDescription, published, publishedAt }: BlogRecord): Meta => ({
  title, slug, excerpt, cover, coverAlt, tags: tags.join(", "), seoTitle, seoDescription, published, publishedAt,
});

/** `<input type="datetime-local">` speaks local time without a zone. */
const toLocal = (iso: string) => (iso ? new Date(+new Date(iso) - new Date(iso).getTimezoneOffset() * 60_000).toISOString().slice(0, 16) : "");

const plain = "block w-full resize-none border-0 bg-transparent p-0 outline-none! placeholder:text-dash-muted [field-sizing:content]";

export default function PostEditor({ post }: { post?: BlogRecord }) {
  const [meta, setMeta] = useState(post ? metaOf(post) : BLANK);
  const [settings, setSettings] = useState(false);
  const [note, setNote] = useState({ text: "", failed: false });
  const [error, setError] = useState("");
  // Each change raises `version`. The post is saved when `saved` has caught up.
  const [version, setVersion] = useState(0);
  const [saved, setSaved] = useState(0);
  const [saving, setSaving] = useState(false);
  const [id, setId] = useState(post?.id);
  const dirty = version !== saved;

  // The address follows the title until the post is out or the address is edited by hand.
  const [ownSlug, setOwnSlug] = useState(Boolean(post && (post.publishedAt || post.slug !== slugifyTitle(post.title))));

  const onState = useCallback((text: string, failed = false) => setNote({ text, failed }), []);

  const editor = useEditor({
    extensions,
    content: post?.body,
    immediatelyRender: false,
    onUpdate: () => setVersion((v) => v + 1),
    editorProps: {
      attributes: { class: "article article-edit", "aria-label": "Post body", role: "textbox", "aria-multiline": "true" },
      handlePaste: (_view, event) => pictures([...(event.clipboardData?.files ?? [])]),
      handleDrop: (view, event, _slice, moved) =>
        !moved && pictures([...(event.dataTransfer?.files ?? [])], view.posAtCoords({ left: event.clientX, top: event.clientY })?.pos),
    },
  });

  function pictures(files: File[], at?: number) {
    const images = files.filter((file) => file.type.startsWith("image/"));
    if (!images.length || !editor) return false;
    void insertPictures(editor, images, onState, at);
    return true;
  }

  const update = (patch: Partial<Meta>) => {
    setMeta((current) => ({ ...current, ...patch, ...(patch.title !== undefined && !ownSlug && { slug: slugifyTitle(patch.title) }) }));
    setVersion((v) => v + 1);
  };

  // ------------------------------------------------ saving
  const latest = useRef({ meta, version, id });
  useEffect(() => {
    latest.current = { ...latest.current, meta, version };
  }, [meta, version]);
  // One save at a time, so an older one can't land after a newer one or create the post twice.
  const queue = useRef<Promise<unknown>>(Promise.resolve());

  const save = useCallback(
    (patch: Partial<Meta> = {}) => {
      const run = async () => {
        const { meta, version, id } = latest.current;
        if (!editor) return false;
        setSaving(true);
        try {
          const next = { ...meta, ...patch };
          const record = await requestJson<BlogRecord>("/api/dashboard/blogs", {
            method: id ? "PUT" : "POST",
            body: JSON.stringify({ ...next, id, tags: next.tags.split(","), body: editor.getJSON() }),
          });
          if (!id) {
            latest.current.id = record.id;
            setId(record.id);
            // The address now names the post, so a reload opens it again.
            window.history.replaceState(null, "", `/dashboard/blog/${record.id}`);
          }
          setMeta((current) => ({ ...current, ...patch, published: record.published, publishedAt: record.publishedAt, slug: current.slug === next.slug ? record.slug : current.slug }));
          setSaved(version);
          setError("");
          return true;
        } catch (saveError) {
          setError(saveError instanceof Error ? saveError.message : "The post wasn't saved.");
          return false;
        } finally {
          setSaving(false);
        }
      };
      const result = queue.current.then(run);
      queue.current = result;
      return result;
    },
    [editor],
  );

  // Drafts save themselves. A published post waits for "Update", so visitors never see half a sentence.
  const auto = dirty && !meta.published && Boolean(meta.title.trim());
  useEffect(() => {
    if (!auto || saving) return;
    const timer = setTimeout(() => void save(), 1200);
    return () => clearTimeout(timer);
  }, [auto, saving, version, save]);

  useEffect(() => {
    if (!dirty) return;
    const onUnload = (event: BeforeUnloadEvent) => event.preventDefault();
    const onClick = (event: MouseEvent) => {
      const link = (event.target as Element).closest?.("a[href]");
      if (!link || link.getAttribute("target") === "_blank" || link.closest(".article-edit")) return;
      if (!window.confirm("You have changes that aren't saved. Leave without them?")) {
        event.preventDefault();
        event.stopPropagation();
      }
    };
    window.addEventListener("beforeunload", onUnload);
    document.addEventListener("click", onClick, true);
    return () => {
      window.removeEventListener("beforeunload", onUnload);
      document.removeEventListener("click", onClick, true);
    };
  }, [dirty]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "s") {
        event.preventDefault();
        void save();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [save]);

  // ------------------------------------------------ banner
  const bannerInput = useRef<HTMLInputElement>(null);
  const setBanner = async (file?: File) => {
    if (!file?.type.startsWith("image/")) return;
    onState("Uploading the banner…");
    try {
      const { url } = await uploadAsset(file);
      update({ cover: url });
      onState("");
    } catch (uploadError) {
      onState(uploadError instanceof Error ? uploadError.message : "Upload failed.", true);
    }
  };
  const bannerDrop = {
    onDragOver: (event: React.DragEvent) => event.preventDefault(),
    onDrop: (event: React.DragEvent) => {
      event.preventDefault();
      void setBanner(event.dataTransfer.files[0]);
    },
  };

  if (!editor) return <div className="h-96 animate-pulse rounded-xl bg-dash-raised" aria-label="Opening the editor" />;

  // `version` changes with every edit, which is when these need counting again.
  const text = editor.getText();
  const words = wordCount(text);
  const scheduled = meta.published && new Date(meta.publishedAt) > new Date();
  const missing = [
    !meta.cover && "No banner. The card in the list and the shared link will have no picture.",
    meta.cover && !meta.coverAlt && "The banner has no description for people who can't see it.",
    (editor.getJSON() as Doc).content.some((node) => node.type === "image" && !node.attrs?.alt) && "A picture in the post has no description.",
    !meta.excerpt && "No subtitle. Search results and the list use it.",
    !text.trim() && "The post is empty.",
  ].filter(Boolean);

  const publish = async (published: boolean) => {
    // The date a writer picked stays. Without one, the post is dated now.
    if (await save({ published, publishedAt: meta.publishedAt || (published ? new Date().toISOString() : "") })) setSettings(false);
  };

  return (
    <div>
      <header className="mb-3 flex flex-wrap items-center gap-2">
        <Link href="/dashboard/blog" className="mr-1 inline-flex h-9 items-center gap-1.5 rounded-lg px-2 text-sm text-dash-fg-2 hover:bg-dash-raised hover:text-dash-fg">
          <ArrowLeft className="size-4" aria-hidden />
          Posts
        </Link>
        <Badge tone={meta.published ? "success" : undefined}>{scheduled ? "Scheduled" : meta.published ? "Published" : "Draft"}</Badge>
        <p role="status" className={note.failed ? "text-[13px] text-dash-danger" : "text-[13px] text-dash-muted"}>
          {note.text || (saving ? "Saving…" : dirty ? (meta.published ? "Changes not published yet" : meta.title.trim() ? "Unsaved changes" : "Add a title to save") : id ? "Saved" : "")}
        </p>
        <div className="ml-auto flex items-center gap-2 max-sm:w-full max-sm:[&>*]:flex-1">
          {id ? (
            <a
              href={`/dashboard/blog/${id}/preview`}
              target="_blank"
              onClick={async (event) => {
                if (!dirty || meta.published) return;
                event.preventDefault();
                const tab = window.open("", "_blank");
                if (await save()) tab?.location.replace(`/dashboard/blog/${id}/preview`);
                else tab?.close();
              }}
              className="inline-flex h-9 items-center justify-center gap-2 rounded-lg px-3 text-sm font-medium text-dash-fg-2 hover:bg-dash-raised hover:text-dash-fg"
            >
              <Eye className="size-4" aria-hidden />
              Preview
            </a>
          ) : null}
          <Button variant="secondary" onClick={() => setSettings(true)}>
            <Settings2 />
            Settings
          </Button>
          {meta.published ? (
            <Button disabled={!dirty || saving} onClick={() => void save()}>Update</Button>
          ) : (
            <Button onClick={() => setSettings(true)}>Publish</Button>
          )}
        </div>
      </header>
      {error && !settings ? <Alert tone="danger" title="Not saved">{error}</Alert> : null}

      <div className="mx-auto mt-6 max-w-[66rem]">
        {meta.cover ? (
          <div {...bannerDrop} className="group/banner relative">
            {/* eslint-disable-next-line @next/next/no-img-element -- the editor shows the file as uploaded */}
            <img src={meta.cover} alt={meta.coverAlt} className="aspect-video w-full rounded-2xl border border-dash-border object-cover" />
            <div className="absolute right-3 top-3 flex gap-2">
              <Button size="sm" variant="secondary" onClick={() => bannerInput.current?.click()}>Replace</Button>
              <Button size="sm" variant="secondary" onClick={() => update({ cover: "", coverAlt: "" })}>Remove</Button>
            </div>
            <input
              value={meta.coverAlt}
              onChange={(e) => update({ coverAlt: e.target.value })}
              placeholder="Describe the banner for people who can't see it"
              aria-label="Banner description"
              className="mt-2 w-full rounded-md border border-transparent bg-transparent px-2 py-1 text-center text-sm text-dash-fg-2 placeholder:text-dash-muted hover:border-dash-border focus:border-dash-accent focus:outline-none"
            />
          </div>
        ) : (
          <button
            type="button"
            {...bannerDrop}
            onClick={() => bannerInput.current?.click()}
            className="flex min-h-36 w-full flex-col items-center justify-center gap-1.5 rounded-2xl border border-dashed border-dash-border-strong text-sm text-dash-fg-2 hover:border-dash-accent hover:text-dash-fg"
          >
            <ImagePlus className="size-6 text-dash-accent" aria-hidden />
            <span className="font-medium">Add a banner</span>
            <span className="text-[13px] text-dash-muted">Click or drop a picture here. 1600 by 900 works well, up to 4MB.</span>
          </button>
        )}
        <input
          ref={bannerInput}
          type="file"
          hidden
          data-banner
          accept="image/jpeg,image/png,image/webp,image/gif,image/svg+xml"
          onChange={(e) => {
            const file = e.target.files?.[0];
            e.target.value = "";
            void setBanner(file);
          }}
        />
      </div>

      <div className="mx-auto mt-8 max-w-[45rem]">
        <textarea
          rows={1}
          value={meta.title}
          autoFocus={!post}
          aria-label="Title"
          placeholder="Title"
          onChange={(e) => update({ title: e.target.value.replace(/\n/g, " ") })}
          onKeyDown={(e) => {
            if (e.key !== "Enter" || e.nativeEvent.isComposing) return;
            e.preventDefault();
            // Right away, so the next letter already lands in the body.
            editor.commands.setTextSelection(0);
            editor.view.focus();
          }}
          className={`${plain} text-[clamp(2rem,5vw,3.25rem)] font-bold leading-[1.1] tracking-tight text-dash-fg`}
        />
        <textarea
          rows={1}
          value={meta.excerpt}
          aria-label="Subtitle"
          placeholder="Subtitle: what the reader gets from this post"
          onChange={(e) => update({ excerpt: e.target.value.replace(/\n/g, " ") })}
          className={`${plain} mt-5 text-lg leading-relaxed text-dash-fg-2 sm:text-xl`}
        />
        <p className="mb-6 mt-5 text-sm text-dash-muted">
          {words.toLocaleString("en")} words · {readingMinutes(words)} min read
        </p>
      </div>

      <BodyEditor editor={editor} onState={onState} />

      <Dialog open={settings} onClose={() => setSettings(false)} title={meta.published ? "Post settings" : "Publish"} size="lg">
        <div className="space-y-5">
          {error ? <Alert tone="danger" title="Not saved">{error}</Alert> : null}
          {missing.length ? (
            <Alert tone="warning" title="Worth fixing first">
              <ul className="list-disc space-y-1 pl-4">{missing.map((item) => <li key={String(item)}>{item}</li>)}</ul>
            </Alert>
          ) : (
            <p className="flex items-center gap-2 text-sm text-dash-success"><Check className="size-4" aria-hidden /> Banner, subtitle and picture descriptions are all there.</p>
          )}
          <Input label="Topics" value={meta.tags} placeholder="Next.js, Security, AI" hint="Separate them with commas. Posts that share a topic link to each other." onChange={(e) => update({ tags: e.target.value })} />
          <div className="grid gap-5 sm:grid-cols-2">
            <Input
              label="Address"
              value={meta.slug}
              className="font-mono"
              hint={meta.published ? `miftaul.com/blog/${meta.slug}. Links to the old address stop working if you change this.` : `miftaul.com/blog/${meta.slug}`}
              onChange={(e) => {
                setOwnSlug(true);
                update({ slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]+/g, "-") });
              }}
            />
            <Input
              type="datetime-local"
              label="Date"
              value={toLocal(meta.publishedAt)}
              hint="Empty means now. With a future date, the post appears then."
              onChange={(e) => update({ publishedAt: e.target.value ? new Date(e.target.value).toISOString() : "" })}
            />
          </div>
          <fieldset className="space-y-4 border-t border-dash-border pt-4">
            <legend className="float-left mb-4 w-full text-sm font-medium text-dash-fg">In search results</legend>
            <div className="clear-both rounded-lg border border-dash-border bg-dash-field p-4">
              <p className="text-xs text-dash-muted">miftaul.com › blog › {meta.slug || "address"}</p>
              <p className="mt-1 text-lg leading-snug text-dash-accent">{meta.seoTitle || meta.title || "Title"}</p>
              <p className="mt-1 line-clamp-2 text-[13px] text-dash-fg-2">{meta.seoDescription || meta.excerpt || text.slice(0, 160)}</p>
            </div>
            <Input label={`Search title (${(meta.seoTitle || meta.title).length} of 60)`} value={meta.seoTitle} placeholder={meta.title} hint="Empty means the post's title." onChange={(e) => update({ seoTitle: e.target.value })} />
            <Textarea label={`Search description (${(meta.seoDescription || meta.excerpt).length} of 160)`} rows={2} value={meta.seoDescription} placeholder={meta.excerpt} hint="Empty means the subtitle." onChange={(e) => update({ seoDescription: e.target.value })} />
          </fieldset>
          <div className="flex flex-wrap justify-end gap-2 border-t border-dash-border pt-4">
            {meta.published ? (
              <>
                <Button variant="ghost" className="mr-auto hover:text-dash-danger" disabled={saving} onClick={() => void publish(false)}>Unpublish</Button>
                <Button disabled={!dirty || saving} onClick={() => void publish(true)}>Update</Button>
              </>
            ) : (
              <>
                <Button variant="ghost" onClick={() => setSettings(false)}>Keep as draft</Button>
                <Button disabled={saving || !meta.title.trim()} onClick={() => void publish(true)}>{meta.publishedAt && new Date(meta.publishedAt) > new Date() ? "Schedule" : "Publish now"}</Button>
              </>
            )}
          </div>
        </div>
      </Dialog>
    </div>
  );
}
