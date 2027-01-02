"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ExternalLink, NotepadText, Pencil, Plus, RotateCw, Trash2 } from "lucide-react";

import { requestJson } from "@/components/dashboard/api";
import { Alert } from "@/components/ui/dashboard/Alert";
import { Badge } from "@/components/ui/dashboard/Badge";
import { Button } from "@/components/ui/dashboard/Button";
import { Card } from "@/components/ui/dashboard/Card";
import { ConfirmDialog } from "@/components/ui/dashboard/ConfirmDialog";
import { EmptyState } from "@/components/ui/dashboard/EmptyState";
import { PageHeader } from "@/components/ui/dashboard/PageHeader";
import { ListSkeleton } from "@/components/ui/dashboard/Skeleton";
import { SearchInput, Toolbar } from "@/components/ui/dashboard/Toolbar";
import { readingMinutes, wordCount } from "@/lib/blog/doc";
import type { BlogRecord } from "@/lib/dashboard/types";

const dateFormat = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric" });

type StatusFilter = "all" | "published" | "draft";

const icon = "grid size-8 place-items-center rounded-lg text-dash-fg-2 hover:bg-dash-raised hover:text-dash-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-dash-accent/60 [&_svg]:size-4";

const newPost = (
  <Link href="/dashboard/blog/new" className="inline-flex h-9 items-center justify-center gap-2 rounded-lg bg-dash-accent px-3.5 text-sm font-medium text-dash-on-accent hover:bg-dash-accent-hover max-sm:w-full">
    <Plus className="size-4" aria-hidden />
    New post
  </Link>
);

export default function BlogsPanel() {
  const [records, setRecords] = useState<BlogRecord[]>([]);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<StatusFilter>("all");
  const [deleteTarget, setDeleteTarget] = useState<BlogRecord | null>(null);
  const [deletePending, setDeletePending] = useState(false);

  const load = async () => {
    try {
      setRecords(await requestJson<BlogRecord[]>("/api/dashboard/blogs"));
      setLoadError("");
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : "Failed to load posts.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const retry = () => {
    setLoading(true);
    setLoadError("");
    void load();
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeletePending(true);
    setError("");
    try {
      await requestJson("/api/dashboard/blogs", { method: "DELETE", body: JSON.stringify({ id: deleteTarget.id }) });
      setStatus("Post deleted.");
      await load();
    } catch (removeError) {
      setError(removeError instanceof Error ? removeError.message : "Failed to delete the post.");
    } finally {
      setDeleteTarget(null);
      setDeletePending(false);
    }
  };

  const publishedCount = records.filter((r) => r.published).length;

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return records.filter(
      (r) => (filter === "all" || r.published === (filter === "published")) && (!q || `${r.title} ${r.slug} ${r.tags.join(" ")}`.toLowerCase().includes(q)),
    );
  }, [records, query, filter]);

  const filterButton = (value: StatusFilter, label: string, count: number) => (
    <button
      key={value}
      type="button"
      aria-pressed={filter === value}
      onClick={() => setFilter(value)}
      className={
        "inline-flex h-7 items-center gap-1.5 rounded-md px-2.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-dash-accent/60 " +
        (filter === value ? "bg-dash-raised text-dash-fg" : "text-dash-muted hover:text-dash-fg")
      }
    >
      {label}
      <span className="tabular-nums">{count}</span>
    </button>
  );

  return (
    <div className="space-y-6">
      <PageHeader title="Blog" description="Write posts, keep them as drafts, and publish when ready." actions={newPost} />

      {status ? <Alert tone="success">{status}</Alert> : null}
      {error ? <Alert tone="danger">{error}</Alert> : null}

      {loading ? (
        <ListSkeleton rows={4} />
      ) : loadError ? (
        <Alert tone="danger" title="Couldn't load posts" action={<Button size="sm" variant="secondary" onClick={retry}><RotateCw />Retry</Button>}>
          {loadError}
        </Alert>
      ) : !records.length ? (
        <EmptyState icon={NotepadText} title="No posts yet" description="Write your first post. It stays a draft until you publish it." action={newPost} />
      ) : (
        <Card title="Posts" flush headerSlot={<Badge>{records.length} total</Badge>}>
          <div className="border-b border-dash-border px-5 py-3">
            <Toolbar className="mb-0">
              <SearchInput value={query} onChange={setQuery} placeholder="Search title or topic…" label="Search posts" />
              <div role="group" aria-label="Filter by status" className="flex gap-0.5 rounded-lg border border-dash-border p-0.5">
                {filterButton("all", "All", records.length)}
                {filterButton("published", "Published", publishedCount)}
                {filterButton("draft", "Drafts", records.length - publishedCount)}
              </div>
            </Toolbar>
          </div>

          {visible.length ? (
            <ul className="divide-y divide-dash-border">
              {visible.map((record) => {
                const scheduled = record.published && new Date(record.publishedAt) > new Date();
                return (
                  <li key={record.id} className="relative flex items-center gap-4 px-5 py-3.5 transition-colors hover:bg-dash-raised/60">
                    {record.cover ? (
                      // eslint-disable-next-line @next/next/no-img-element -- a small thumbnail behind the login
                      <img src={record.cover} alt="" loading="lazy" className="aspect-video w-24 shrink-0 rounded-md object-cover max-sm:hidden" />
                    ) : (
                      <span aria-hidden className="grid aspect-video w-24 shrink-0 place-items-center rounded-md bg-dash-raised text-dash-muted max-sm:hidden"><NotepadText className="size-5" /></span>
                    )}
                    <div className="min-w-0 flex-1">
                      <Link href={`/dashboard/blog/${record.id}`} className="line-clamp-2 text-sm font-medium text-dash-fg after:absolute after:inset-0">{record.title}</Link>
                      <p className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[13px] text-dash-muted">
                        {record.published ? <Badge tone="success">{scheduled ? "Scheduled" : "Published"}</Badge> : <Badge>Draft</Badge>}
                        {record.published ? dateFormat.format(new Date(record.publishedAt)) : `Edited ${dateFormat.format(new Date(record.updatedAt))}`}
                        <span>{readingMinutes(wordCount(record.content))} min read</span>
                      </p>
                    </div>
                    <div className="relative flex gap-1">
                      {record.published && !scheduled ? (
                        <a href={`/blog/${record.slug}`} target="_blank" aria-label={`View ${record.title} on the site`} title="View on the site" className={icon}><ExternalLink /></a>
                      ) : null}
                      <Link href={`/dashboard/blog/${record.id}`} aria-label={`Edit ${record.title}`} title="Edit" className={icon}><Pencil /></Link>
                      <button type="button" onClick={() => setDeleteTarget(record)} aria-label={`Delete ${record.title}`} title="Delete" className={`${icon} hover:text-dash-danger`}><Trash2 /></button>
                    </div>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="px-5 py-10 text-center text-sm text-dash-muted">No posts match these filters.</p>
          )}
        </Card>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        title="Delete post?"
        message={deleteTarget ? `Delete "${deleteTarget.title}"? This cannot be undone.` : ""}
        confirmLabel="Delete"
        danger
        pending={deletePending}
      />
    </div>
  );
}
