"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Eye, Globe, GripVertical, Plus, Redo2, RotateCw, Trash2, Undo2 } from "lucide-react";

import { requestJson } from "@/components/dashboard/api";
import CvCanvas from "@/components/dashboard/cv/CvCanvas";
import { blockName, LIBRARY, LOOKS, type Component } from "@/components/dashboard/cv/library";
import { useDrag, type Dragged } from "@/components/dashboard/cv/useDrag";
import { FieldSettings, Group, type FieldConfig } from "@/components/dashboard/fields";
import { Alert } from "@/components/ui/dashboard/Alert";
import { Button } from "@/components/ui/dashboard/Button";
import { ColorPicker } from "@/components/ui/dashboard/ColorPicker";
import { ConfirmDialog } from "@/components/ui/dashboard/ConfirmDialog";
import { Dialog } from "@/components/ui/dashboard/Dialog";
import { Input } from "@/components/ui/dashboard/Input";
import { PageHeader } from "@/components/ui/dashboard/PageHeader";
import { Select } from "@/components/ui/dashboard/Select";
import { ListSkeleton } from "@/components/ui/dashboard/Skeleton";
import { cn } from "@/lib/cn";
import {
  copyBlock, CV_BLANKS, CV_OPTIONS, DEFAULT_STYLE, findBlock, insertBlock, makeBlock, moveBlock, removeBlock, stepBlock, toTwoColumns, updateBlock,
  type CvBlock, type CvData, type CvRecord, type CvRole, type Place,
} from "@/lib/resume/cv";

const ENDPOINT = "/api/dashboard/cv";

const FIELDS: FieldConfig = {
  labels: {
    details: "Contact line",
    links: "Links line",
    note: "Line under the links",
    title: "Title",
    suffix: "Text after the title",
    align: "Position",
    rows: "Lines",
    levels: "Levels",
    level: "Level",
    large: "Large degree title",
    bold: "Show **bold** words as bold",
    companyLinks: "Company links",
    entries: "Entries",
    bullets: "Bullet points",
    description: "Bullet points",
    schools: "Schools",
    institute: "School",
    records: "Entries",
    stats: "Numbers",
    roles: "Jobs",
    show: "Show on this CV",
    location: "Location",
    duration: "Dates",
    type: "Type, for example Full-time",
    split: "Column widths",
    margins: "Page margins",
    headings: "Section headings",
    textSize: "Text size",
    spacing: "Space between sections",
  },
  hints: {
    roles: "These are the jobs on your website. What you change here also changes the Experience page. To delete a job, use Experience in the menu.",
    companyLinks: "Write the company exactly as in the job.",
  },
  blanks: { ...CV_BLANKS, roles: { id: 0, title: "Job title", company: "Company", location: "", duration: "", type: "", description: [""], show: true }, description: "" },
  long: ["text", "bullets", "description", "value", "note"],
  options: CV_OPTIONS,
  ranges: { level: [1, 5, " of 5"], width: [5, 100, "%"], height: [4, 400, "px"], textSize: [75, 125, "%"], spacing: [50, 200, "%"] },
  fixed: ["roles"],
  skip: ["id"],
  narrow: true,
};

type Draft = { name: string; data: CvData; roles: CvRole[] };
type History = { past: Draft[]; now: Draft; future: Draft[]; tag: string; at: number };
type Saved = { cv: CvRecord; cvs: CvRecord[]; roles: CvRole[] };
type Item = Dragged & { add?: Component };
type Tab = "add" | "edit" | "design";

const TABS: [Tab, string][] = [["add", "Components"], ["edit", "Edit"], ["design", "Design"]];

export default function CvPanel() {
  const [cvs, setCvs] = useState<CvRecord[] | null>(null);
  const [roles, setRoles] = useState<CvRole[]>([]);
  const [openId, setOpenId] = useState(0);
  const [loadError, setLoadError] = useState("");
  const [attempt, setAttempt] = useState(0);
  // A new editor for each CV opened, but not when the first save gives the built-in one its id.
  const [session, setSession] = useState(0);
  const show = (id: number) => {
    setOpenId(id);
    setSession((n) => n + 1);
  };

  useEffect(() => {
    requestJson<{ cvs: CvRecord[]; roles: CvRole[] }>(ENDPOINT).then(
      (loaded) => {
        setCvs(loaded.cvs);
        setRoles(loaded.roles);
        setOpenId(loaded.cvs[0].id);
      },
      (error: Error) => setLoadError(error.message),
    );
  }, [attempt]);

  const open = cvs?.find((cv) => cv.id === openId);

  if (loadError) {
    return (
      <Alert
        tone="danger"
        title="Couldn't load your CVs"
        action={
          <Button size="sm" variant="secondary" onClick={() => { setLoadError(""); setAttempt((n) => n + 1); }}>
            <RotateCw aria-hidden />
            Retry
          </Button>
        }
      >
        {loadError}
      </Alert>
    );
  }
  if (!cvs || !open) return <ListSkeleton rows={6} />;

  return (
    <Editor
      key={session}
      cvs={cvs}
      saved={open}
      savedRoles={roles}
      onOpen={show}
      onSaved={(result, created) => {
        setCvs(result.cvs);
        setRoles(result.roles);
        if (created) show(result.cv.id);
        else setOpenId(result.cv.id);
      }}
      onLive={(id) => setCvs(cvs.map((item) => ({ ...item, live: item.id === id })))}
      onDeleted={(id) => {
        const rest = cvs.filter((item) => item.id !== id);
        setCvs(rest);
        show((rest.find((item) => item.live) ?? rest[0]).id);
      }}
    />
  );
}

function Editor({ cvs, saved, savedRoles, onOpen, onSaved, onLive, onDeleted }: {
  cvs: CvRecord[];
  saved: CvRecord;
  savedRoles: CvRole[];
  onOpen: (id: number) => void;
  onSaved: (result: Saved, created?: boolean) => void;
  onLive: (id: number) => void;
  onDeleted: (id: number) => void;
}) {
  const [history, setHistory] = useState<History>(() => ({ past: [], now: { name: saved.name, data: saved.data, roles: savedRoles }, future: [], tag: "", at: 0 }));
  const [base, setBase] = useState(history.now);
  // Changes on undo, so the side panel's lists start over from the restored values.
  const [revision, setRevision] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [tab, setTab] = useState<Tab>("add");
  // On a phone the side panel is a sheet that can be closed.
  const [sheet, setSheet] = useState(false);
  const [busy, setBusy] = useState("");
  const [message, setMessage] = useState<{ tone: "ok" | "error"; text: string } | null>(null);
  const [creating, setCreating] = useState<{ name: string; from: string } | null>(null);
  const [confirm, setConfirm] = useState<{ title: string; message: string; label: string; danger?: boolean; run: () => void | Promise<void> } | null>(null);

  const { name, data, roles } = history.now;
  const { blocks, style } = data;
  const dirty = history.now !== base;
  const block = selected ? findBlock(blocks, selected)?.block : undefined;

  /** Edits with the same tag in quick succession are one undo step. */
  const edit = useCallback((change: (draft: Draft) => Draft, tag = "") => {
    setMessage(null);
    setHistory((current) => {
      const next = change(current.now);
      if (next === current.now) return current;
      const at = Date.now();
      const same = tag && tag === current.tag && at - current.at < 1000;
      return { past: same ? current.past : [...current.past.slice(-99), current.now], now: next, future: [], tag, at };
    });
  }, []);
  const editBlocks = useCallback((change: (list: CvBlock[]) => CvBlock[], tag = "") => edit((draft) => {
    const next = change(draft.data.blocks);
    return next === draft.data.blocks ? draft : { ...draft, data: { ...draft.data, blocks: next } };
  }, tag), [edit]);

  const undo = useCallback(() => {
    setHistory((h) => (h.past.length ? { past: h.past.slice(0, -1), now: h.past.at(-1)!, future: [h.now, ...h.future], tag: "", at: 0 } : h));
    setRevision((n) => n + 1);
  }, []);
  const redo = useCallback(() => {
    setHistory((h) => (h.future.length ? { past: [...h.past, h.now], now: h.future[0], future: h.future.slice(1), tag: "", at: 0 } : h));
    setRevision((n) => n + 1);
  }, []);

  const remove = useCallback((id: string) => {
    editBlocks((list) => removeBlock(list, id));
    setSelected(null);
  }, [editBlocks]);

  const select = (id: string | null) => {
    setSelected(id);
    if (id) {
      setTab("edit");
      setSheet(true);
    } else if (tab === "edit") setTab("add");
  };

  const add = (component: Component, place: Place) => {
    const next = makeBlock(component.type, component.fields);
    editBlocks((list) => insertBlock(list, next, place));
    select(next.id);
  };
  const { item, place, ghost, start, wasDragged } = useDrag<Item>((dropped, to) => {
    if (dropped.add) add(dropped.add, to);
    else editBlocks((list) => moveBlock(list, dropped.id!, to));
  });
  /** A tap adds after the selected block, or at the end. */
  const addHere = (component: Component) => {
    const at = selected ? findBlock(blocks, selected) : null;
    const inside = at && !(component.type === "columns" && at.container !== "root");
    add(component, inside ? { container: at.container, index: at.index + 1 } : { container: "root", index: blocks.length });
  };

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const typing = (event.target as HTMLElement).closest("input, textarea, select, [contenteditable]");
      const command = event.ctrlKey || event.metaKey;
      const key = event.key.toLowerCase();
      // In a field the browser's own undo applies.
      if (typing || busy || document.querySelector('[role="dialog"]')) return;
      if (command && (key === "y" || (key === "z" && event.shiftKey))) redo();
      else if (command && key === "z") undo();
      else if ((key === "delete" || key === "backspace") && selected) remove(selected);
      else return;
      event.preventDefault();
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [undo, redo, remove, selected, busy]);

  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    addEventListener("beforeunload", warn);
    return () => removeEventListener("beforeunload", warn);
  }, [dirty]);

  const run = async (label: string, work: () => Promise<string | void>) => {
    setBusy(label);
    setMessage(null);
    try {
      const text = await work();
      if (text) setMessage({ tone: "ok", text });
    } catch (error) {
      setMessage({ tone: "error", text: error instanceof Error ? error.message : "Something went wrong." });
    } finally {
      setBusy("");
    }
  };

  const save = () => run("save", async () => {
    const body = { id: saved.id, name, data, roles: roles === base.roles ? undefined : roles };
    const result = await requestJson<Saved>(ENDPOINT, { method: "PUT", body: JSON.stringify(body) });
    const now = { name: result.cv.name, data: result.cv.data, roles: result.roles };
    setHistory({ past: [], now, future: [], tag: "", at: 0 });
    setBase(now);
    setRevision((n) => n + 1);
    onSaved(result);
    return result.cv.live ? "Saved. The website shows it on the next visit." : "Saved.";
  });

  const preview = () => {
    // Opened by the click itself; browsers block a window opened after the wait.
    const view = window.open("", "_blank");
    void run("preview", async () => {
      try {
        const response = await fetch("/api/resume/pdf", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ data, roles }) });
        if (!response.ok) throw new Error(((await response.json().catch(() => null)) as { error?: string } | null)?.error ?? "Could not make the PDF.");
        const url = URL.createObjectURL(await response.blob());
        if (view) view.location.href = url;
        else window.location.href = url;
      } catch (error) {
        view?.close();
        throw error;
      }
    });
  };

  const create = () => run("create", async () => {
    const { from } = creating!;
    const content: CvData =
      from === "blank"
        ? { style: DEFAULT_STYLE, blocks: [makeBlock("header", LIBRARY[0].items[0].fields)] }
        : { style, blocks: from === "columns" ? toTwoColumns(blocks) : blocks };
    const result = await requestJson<Saved>(ENDPOINT, { method: "PUT", body: JSON.stringify({ name: creating!.name, data: content }) });
    setCreating(null);
    onSaved(result, true);
  });

  const leave = (go: () => void) =>
    dirty ? setConfirm({ title: "Leave without saving?", message: "The changes to this CV are not saved yet.", label: "Leave", danger: true, run: go }) : go();

  // The jobs belong to the website, so they sit next to the block and not in it.
  const fields = useMemo(() => {
    if (!block || block.type === "columns") return block ? { split: block.split } : null;
    const own = Object.fromEntries(Object.entries(block).filter(([key]) => key !== "id" && key !== "type"));
    if (block.type !== "experience") return own;
    delete own.hidden;
    return { ...own, roles: roles.map(({ id, title, company, location, duration, type, description }) => ({ id, title, company, location, duration, type, description, show: !block.hidden.includes(id) })) };
  }, [block, roles]);

  const changeFields = (next: Record<string, unknown>) => {
    if (!block) return;
    edit((draft) => {
      if (block.type !== "experience") return { ...draft, data: { ...draft.data, blocks: updateBlock(draft.data.blocks, { ...block, ...next } as CvBlock) } };
      const { roles: rows, ...rest } = next as { roles: (CvRole & { show: boolean })[] };
      const jobs = rows.map(({ id, title, company, location, duration, type, description, show }) => ({ show, role: { id: id || -Date.now(), title, company, location, duration, type, description } }));
      const changed = JSON.stringify(jobs.map((job) => job.role)) !== JSON.stringify(draft.roles.map(({ id, title, company, location, duration, type, description }) => ({ id, title, company, location, duration, type, description })));
      const nextBlock = { ...block, ...rest, hidden: jobs.filter((job) => !job.show).map((job) => job.role.id) } as CvBlock;
      return { ...draft, roles: changed ? jobs.map((job) => job.role) : draft.roles, data: { ...draft.data, blocks: updateBlock(draft.data.blocks, nextBlock) } };
    }, `fields:${block.id}`);
  };
  const changeStyle = (next: object, tag = "") => edit((draft) => ({ ...draft, data: { ...draft.data, style: { ...draft.data.style, ...next } } }), tag);

  const { accent, ...look } = style;

  return (
    <FieldSettings value={FIELDS}>
      <PageHeader
        title="CV editor"
        description="Drag components onto the page, click one to edit it, and save. The CV marked as on the website is the one visitors see and download."
        actions={
          <>
            <Button variant="secondary" className="max-sm:flex-1" onClick={() => setCreating({ name: `${name} copy`, from: "copy" })}>
              <Plus aria-hidden />
              New CV
            </Button>
            <Button variant="secondary" className="max-sm:flex-1" onClick={preview} disabled={Boolean(busy)}>
              <Eye aria-hidden />
              {busy === "preview" ? "Making PDF…" : "Preview PDF"}
            </Button>
            <Button className="max-sm:w-full" onClick={() => void save()} disabled={Boolean(busy) || (!dirty && saved.id > 0)}>
              {busy === "save" ? "Saving…" : "Save"}
            </Button>
          </>
        }
      />

      {/* Closed while saving: the answer replaces the draft, and later typing would be lost. */}
      <div inert={busy === "save" || busy === "create"} className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_380px]">
        <div className="min-w-0">
          <div className="mb-4 flex flex-wrap items-end gap-2">
            {cvs.length > 1 ? (
              <div className="w-full sm:w-44">
                <Select label="Open" value={saved.id} onChange={(event) => { const id = Number(event.target.value); leave(() => onOpen(id)); }}>
                  {cvs.map((cv) => <option key={cv.id} value={cv.id}>{cv.name}{cv.live ? " (on website)" : ""}</option>)}
                </Select>
              </div>
            ) : null}
            <div className="min-w-0 flex-1 basis-40 sm:max-w-xs">
              <Input label="Name, only you see it" value={name} maxLength={80} onChange={(event) => { const value = event.target.value; edit((draft) => ({ ...draft, name: value }), "name"); }} />
            </div>
            <div className="ml-auto flex items-center gap-1">
              <Button variant="ghost" aria-label="Undo" title="Undo (Ctrl+Z)" onClick={undo} disabled={!history.past.length}><Undo2 aria-hidden /></Button>
              <Button variant="ghost" aria-label="Redo" title="Redo (Ctrl+Shift+Z)" onClick={redo} disabled={!history.future.length}><Redo2 aria-hidden /></Button>
              {saved.live ? (
                <span className="inline-flex h-9 items-center gap-1.5 px-2 text-[13px] font-medium text-dash-fg-2"><Globe className="size-4 text-dash-accent" aria-hidden />On the website</span>
              ) : (
                <>
                  <Button
                    variant="secondary"
                    disabled={Boolean(busy) || dirty}
                    title={dirty ? "Save first" : undefined}
                    onClick={() => setConfirm({
                      title: "Put this CV on the website?",
                      message: `"${name}" replaces the CV visitors see and download now. The other one stays here.`,
                      label: "Put on website",
                      run: () => run("live", async () => {
                        await requestJson(ENDPOINT, { method: "PATCH", body: JSON.stringify({ id: saved.id }) });
                        onLive(saved.id);
                        return "This CV is now on the website.";
                      }),
                    })}
                  >
                    <Globe aria-hidden />
                    Put on website
                  </Button>
                  <Button
                    variant="ghost"
                    aria-label="Delete this CV"
                    title="Delete this CV"
                    disabled={Boolean(busy)}
                    onClick={() => setConfirm({
                      title: "Delete this CV?",
                      message: `"${saved.name}" is removed for good. Your jobs on the website stay.`,
                      label: "Delete",
                      danger: true,
                      run: () => run("delete", async () => {
                        await requestJson(ENDPOINT, { method: "DELETE", body: JSON.stringify({ id: saved.id }) });
                        onDeleted(saved.id);
                      }),
                    })}
                  >
                    <Trash2 aria-hidden />
                  </Button>
                </>
              )}
            </div>
          </div>

          <p role="status" className={cn("mb-3 min-h-5 text-[13px]", message?.tone === "error" ? "text-dash-danger" : dirty && !message ? "text-dash-warning" : "text-dash-muted")}>
            {message?.text ?? (dirty ? "Unsaved changes" : "No unsaved changes")}
          </p>

          <div className="pb-24 pt-10 max-xl:pb-[62dvh]">
            <CvCanvas
              cv={data}
              roles={roles}
              selected={selected}
              dragging={item}
              place={place}
              onGrab={start}
              onSelect={(id) => wasDragged() || select(id)}
              onStep={(id, delta) => editBlocks((list) => stepBlock(list, id, delta))}
              onCopy={(id) => {
                const at = findBlock(blocks, id)!;
                const copy = copyBlock(at.block);
                editBlocks((list) => insertBlock(list, copy, { container: at.container, index: at.index + 1 }));
                select(copy.id);
              }}
              onRemove={remove}
            />
          </div>
        </div>

        <aside
          aria-label="CV tools"
          className={cn(
            "flex flex-col border border-dash-border-strong bg-dash-surface transition-opacity",
            "max-xl:fixed max-xl:inset-x-0 max-xl:bottom-0 max-xl:z-30 max-xl:max-h-[58dvh] max-xl:rounded-t-2xl max-xl:shadow-[0_-12px_40px_rgb(0_0_0/0.35)] lg:max-xl:left-60",
            "xl:sticky xl:top-4 xl:max-h-[calc(100dvh-2rem)] xl:rounded-xl",
            // Out of the way while something is carried to the page.
            item && "max-xl:pointer-events-none max-xl:opacity-0",
          )}
        >
          <div role="tablist" aria-label="CV tools" className="flex shrink-0 border-b border-dash-border p-1.5">
            {TABS.map(([key, label]) => (
              <button
                key={key}
                type="button"
                role="tab"
                id={`cv-tab-${key}`}
                aria-selected={tab === key}
                aria-controls="cv-tools"
                onClick={() => { setSheet(tab !== key || !sheet); setTab(key); }}
                className={cn(
                  "h-11 flex-1 rounded-lg text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-dash-accent/60",
                  tab === key ? "bg-dash-raised text-dash-fg" : "text-dash-muted hover:text-dash-fg",
                )}
              >
                {label}
              </button>
            ))}
          </div>

          <div id="cv-tools" role="tabpanel" aria-labelledby={`cv-tab-${tab}`} className={cn("min-h-0 overflow-y-auto overscroll-contain p-4", !sheet && "max-xl:hidden")}>
            {tab === "add" ? (
              <div className="space-y-5">
                <p className="text-[13px] text-dash-muted">Drag one onto the page. A click adds it {selected ? "after the selected part" : "at the end"}.</p>
                {LIBRARY.map((group) => (
                  <section key={group.group}>
                    <h2 className="mb-2 text-[13px] font-medium text-dash-fg-2">{group.group}</h2>
                    <ul className="grid grid-cols-2 gap-2">
                      {group.items.map((component) => {
                        const carried: Item = { label: component.label, add: component, rootOnly: component.type === "columns" };
                        return (
                          <li key={component.label} className="flex items-stretch rounded-lg border border-dash-border bg-dash-field hover:border-dash-accent">
                            <button
                              type="button"
                              onPointerDown={(event) => start(event, carried)}
                              onClick={() => wasDragged() || addHere(component)}
                              className="flex min-h-11 min-w-0 flex-1 cursor-grab items-center gap-2 rounded-lg px-2.5 text-left text-[13px] font-medium text-dash-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-dash-accent/60"
                            >
                              <component.icon className="size-4 shrink-0 text-dash-accent" aria-hidden />
                              <span className="min-w-0">{component.label}</span>
                            </button>
                            {/* A finger drags from here, so the list itself still scrolls. */}
                            <span aria-hidden data-cv-grip onPointerDown={(event) => start(event, carried, true)} className="grid w-9 shrink-0 cursor-grab touch-none place-items-center text-dash-muted">
                              <GripVertical className="size-4" />
                            </span>
                          </li>
                        );
                      })}
                    </ul>
                  </section>
                ))}
              </div>
            ) : tab === "design" ? (
              <div className="space-y-5">
                <div>
                  <h2 className="mb-2 text-[13px] font-medium text-dash-fg-2">Ready-made looks</h2>
                  <div className="grid grid-cols-2 gap-2">
                    {LOOKS.map((preset) => (
                      <button key={preset.name} type="button" onClick={() => changeStyle(preset.style)} className="flex min-h-11 items-center gap-2.5 rounded-lg border border-dash-border bg-dash-field px-3 text-[13px] font-medium text-dash-fg hover:border-dash-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-dash-accent/60">
                        <span aria-hidden className="size-4 rounded-full border border-white/40" style={{ background: preset.style.accent }} />
                        {preset.name}
                      </button>
                    ))}
                  </div>
                </div>
                <ColorPicker label="Accent colour" value={accent} onChange={(value) => changeStyle({ accent: value }, "accent")} />
                <Group value={look} onChange={(next) => changeStyle(next, "look")} />
              </div>
            ) : block && fields ? (
              <div key={`${block.id}:${revision}`} className="space-y-4">
                <h2 className="text-[15px] font-semibold text-dash-fg">{blockName(block)}</h2>
                {block.type === "columns" ? <p className="text-[13px] text-dash-muted">Drag components into either side.</p> : null}
                {block.type === "pagebreak" ? <p className="text-[13px] text-dash-muted">What follows starts on a new page in the PDF.</p> : null}
                <Group value={fields} onChange={changeFields} />
                {"heading" in block ? <p className="text-[13px] text-dash-muted">In longer text, **two stars** make words bold and [text](https://address) makes a link.</p> : null}
              </div>
            ) : (
              <p className="text-sm text-dash-muted">Click a part of the CV to edit it.</p>
            )}
          </div>
        </aside>
      </div>

      {item ? (
        <div ref={ghost} className="pointer-events-none fixed left-0 top-0 z-50 flex items-center gap-2 rounded-lg bg-[#1d4ed8] px-3 py-2 text-sm font-medium text-white shadow-xl" style={{ transform: "translate(-999px, 0)" }}>
          <GripVertical className="size-4" aria-hidden />
          {item.label}
        </div>
      ) : null}

      <Dialog open={Boolean(creating)} onClose={() => setCreating(null)} title="New CV" description="It is saved here and stays off the website until you put it there." size="sm">
        {creating ? (
          <form className="space-y-4" onSubmit={(event) => { event.preventDefault(); leave(() => void create()); }}>
            <Input label="Name" required maxLength={80} value={creating.name} onChange={(event) => setCreating({ ...creating, name: event.target.value })} />
            <Select label="Start from" value={creating.from} onChange={(event) => setCreating({ ...creating, from: event.target.value })}>
              <option value="copy">A copy of this CV</option>
              <option value="columns">This CV in two columns</option>
              <option value="blank">An empty page</option>
            </Select>
            {message?.tone === "error" ? <p role="alert" className="text-[13px] text-dash-danger">{message.text}</p> : null}
            <div className="flex justify-end gap-2">
              <Button variant="ghost" onClick={() => setCreating(null)}>Cancel</Button>
              <Button type="submit" disabled={Boolean(busy)}>{busy === "create" ? "Creating…" : "Create"}</Button>
            </div>
          </form>
        ) : null}
      </Dialog>

      <ConfirmDialog
        open={Boolean(confirm)}
        onClose={() => setConfirm(null)}
        title={confirm?.title ?? ""}
        message={confirm?.message ?? ""}
        confirmLabel={confirm?.label}
        danger={confirm?.danger}
        onConfirm={() => { void confirm?.run(); setConfirm(null); }}
      />
    </FieldSettings>
  );
}
