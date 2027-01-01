"use client";

import { useEffect, useState } from "react";
import { Reorder } from "framer-motion";
import { Plus, RotateCw, Trash2 } from "lucide-react";

import { requestJson } from "@/components/dashboard/api";
import { Alert } from "@/components/ui/dashboard/Alert";
import { Button } from "@/components/ui/dashboard/Button";
import { ImageUpload } from "@/components/ui/dashboard/ImageUpload";
import { Input } from "@/components/ui/dashboard/Input";
import { PageHeader } from "@/components/ui/dashboard/PageHeader";
import { ListSkeleton } from "@/components/ui/dashboard/Skeleton";
import { Select } from "@/components/ui/dashboard/Select";
import { SortableItem } from "@/components/ui/dashboard/SortableItem";
import { Textarea } from "@/components/ui/dashboard/Textarea";
import { ICONS } from "@/components/site/icons";
import { BLANK_ITEMS, type SiteContent } from "@/lib/site-content";

const LABELS: Record<string, string> = {
  brandLogo: "Logo in the navbar",
  brandName: "Name in the navbar",
  brandTitle: "Title under the name in the navbar",
  label: "Small text above the title",
  logo: "Logo",
  heroImage: "Hero image",
  footerWord: "Large word in the footer",
  line1: "Heading, line 1",
  line2: "Heading, line 2",
  extraStats: "Extra stats",
  openTo: "Open to",
  roles: "Roles shown in the hero",
  caption1: "Photo caption, line 1",
  caption2: "Photo caption, line 2",
  visible: "Show this section (featured reviews only)",
  offline: "Right now",
  content: "Contents page",
  travel: "Travel Story page",
  achievements: "Achievements page",
  text: "Text",
  entries: "Entries",
  offerings: "Services",
  questions: "Questions",
  details: "Details",
  faq: "Questions and answers",
  points: "Points",
  sections: "Text sections",
};

const HINTS: Record<string, string> = {
  content: "The page and its menu item appear once it has an item.",
  travel: "The page and its menu item appear once it has an item.",
  achievements: "The page and its menu item appear once it has an item.",
  about: "The body text comes from Profile, Detailed summary.",
};

const LIST_HINTS: Record<string, string> = {
  offerings: "Drag a service by its grip to change its place on the site. Its title makes its address: LLM Engineering opens at /services/llm-engineering.",
  projects: "Case studies shown on the service's page. Use the last part of the project's address, for example crebrains.",
};

const labelFor = (key: string) => LABELS[key] ?? key.charAt(0).toUpperCase() + key.slice(1);

type FieldProps = { name: string; value: unknown; onChange: (next: unknown) => void };

/** What a closed row is called: its title or question, else the first text in it. */
const nameOf = (entry: Record<string, unknown>) =>
  String(entry.title || entry.question || Object.entries(entry).find(([key, v]) => v && typeof v === "string" && key !== "icon")?.[1] || "Untitled");

/** A list in the order the site shows it. Rows drag by their grip; a row with several fields opens to edit them. */
function ListField({ name, value, onChange }: FieldProps & { value: unknown[] }) {
  const label = labelFor(name);
  // Entries have no id of their own, and a row must keep its identity while it moves.
  const [keys, setKeys] = useState(() => value.map(() => crypto.randomUUID() as string));
  const [added, setAdded] = useState("");

  const reorder = (next: string[]) => {
    setKeys(next);
    onChange(next.map((key) => value[keys.indexOf(key)]));
  };
  const move = (from: number, delta: number) => {
    const to = from + delta;
    if (to < 0 || to >= keys.length) return;
    const next = [...keys];
    next.splice(to, 0, ...next.splice(from, 1));
    reorder(next);
  };

  return (
    <fieldset className="min-w-0 space-y-3 md:col-span-2">
      <legend className="text-[13px] font-medium text-dash-fg-2">{label}</legend>
      {LIST_HINTS[name] ? <p className="text-[13px] text-dash-muted">{LIST_HINTS[name]}</p> : null}
      <Reorder.Group as="ol" axis="y" values={keys} onReorder={reorder} className="space-y-2">
        {value.map((entry, index) => {
          const simple = typeof entry === "string";
          const title = simple ? entry || `${label} ${index + 1}` : nameOf(entry as Record<string, unknown>);
          const replace = (next: unknown) => onChange(value.map((item, i) => (i === index ? next : item)));
          return (
            <SortableItem
              key={keys[index]}
              value={keys[index]}
              label={title}
              onMove={(delta) => move(index, delta)}
              className={simple ? "" : "rounded-lg border border-dash-border bg-dash-surface"}
            >
              {(handle) => (
                <div className={simple ? "flex items-center gap-1" : "flex items-start gap-1 p-1"}>
                  {handle}
                  {simple ? (
                    <div className="min-w-0 flex-1">
                      <Input aria-label={`${label} ${index + 1}`} value={entry} onChange={(e) => replace(e.target.value)} />
                    </div>
                  ) : (
                    <details className="min-w-0 flex-1" open={keys[index] === added || undefined}>
                      <summary className="flex min-h-11 items-center rounded-md px-2 text-sm font-medium text-dash-fg hover:bg-dash-raised focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-dash-accent/60">
                        <span className="truncate">{title}</span>
                      </summary>
                      <div className="px-2 pb-4 pt-3">
                        <Group value={entry as Record<string, unknown>} onChange={replace} />
                      </div>
                    </details>
                  )}
                  <Button
                    variant="ghost"
                    className="h-11"
                    aria-label={`Remove ${title}`}
                    onClick={() => {
                      setKeys(keys.filter((_, i) => i !== index));
                      onChange(value.filter((_, i) => i !== index));
                    }}
                  >
                    <Trash2 aria-hidden />
                  </Button>
                </div>
              )}
            </SortableItem>
          );
        })}
      </Reorder.Group>
      <Button
        size="sm"
        variant="secondary"
        onClick={() => {
          const key = crypto.randomUUID();
          setKeys([...keys, key]);
          setAdded(key);
          onChange([...value, structuredClone(BLANK_ITEMS[name])]);
        }}
      >
        <Plus aria-hidden />
        Add
      </Button>
    </fieldset>
  );
}

/** One editor for the whole document: the value's own shape decides the control. */
function Field({ name, value, onChange }: FieldProps) {
  const label = labelFor(name);

  if (Array.isArray(value)) return <ListField name={name} value={value} onChange={onChange} />;

  if (typeof value === "boolean") {
    return (
      <label className="flex cursor-pointer items-center gap-2 text-sm text-dash-fg-2 md:col-span-2">
        <input type="checkbox" checked={value} onChange={(e) => onChange(e.target.checked)} className="size-4 accent-dash-accent" />
        {label}
      </label>
    );
  }

  const text = String(value ?? "");
  if (["image", "heroImage", "brandLogo", "logo"].includes(name)) {
    return (
      <div className="md:col-span-2">
        <ImageUpload label={label} value={text} onChange={onChange} />
      </div>
    );
  }
  if (name === "icon") {
    return (
      <Select label={label} value={text} onChange={(e) => onChange(e.target.value)}>
        {Object.keys(ICONS).map((icon) => (
          <option key={icon} value={icon}>
            {icon}
          </option>
        ))}
      </Select>
    );
  }
  if (name === "text" || name === "details" || name === "answer") {
    return (
      <div className="md:col-span-2">
        <Textarea label={label} rows={3} value={text} onChange={(e) => onChange(e.target.value)} />
      </div>
    );
  }
  return <Input label={label} value={text} onChange={(e) => onChange(e.target.value)} />;
}

function Group({ value, onChange }: { value: Record<string, unknown>; onChange: (next: Record<string, unknown>) => void }) {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      {Object.entries(value).map(([key, entry]) => (
        <Field key={key} name={key} value={entry} onChange={(next) => onChange({ ...value, [key]: next })} />
      ))}
    </div>
  );
}

const URL_ENDPOINT = "/api/dashboard/content";

export default function ContentPanel() {
  const [content, setContent] = useState<SiteContent | null>(null);
  const [loadError, setLoadError] = useState("");
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState<{ tone: "idle" | "dirty" | "saving" | "saved" | "error"; message: string }>({
    tone: "idle",
    message: "No unsaved changes",
  });

  useEffect(() => {
    requestJson<SiteContent>(URL_ENDPOINT).then(setContent, (error: Error) => setLoadError(error.message));
  }, [attempt]);

  useEffect(() => {
    if (state.tone !== "dirty") return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [state.tone]);

  const edit = (patch: Partial<SiteContent>) => {
    setContent((current) => (current ? { ...current, ...patch } : current));
    setState({ tone: "dirty", message: "Unsaved changes" });
  };

  const save = async () => {
    setState({ tone: "saving", message: "Saving…" });
    try {
      setContent(await requestJson<SiteContent>(URL_ENDPOINT, { method: "PUT", body: JSON.stringify(content) }));
      setState({ tone: "saved", message: "Saved. The site shows it on the next visit." });
    } catch (error) {
      setState({ tone: "error", message: error instanceof Error ? error.message : "Failed to save." });
    }
  };

  const entries = Object.entries(content ?? {});
  const general = Object.fromEntries(entries.filter(([, v]) => typeof v === "string" || Array.isArray(v)));
  const sections = entries.filter(([, v]) => typeof v === "object" && !Array.isArray(v));

  return (
    <div className="space-y-6">
      <PageHeader title="Site content" description="Headings, services, impact, and the extra pages. Open a section to edit it." />

      {loadError ? (
        <Alert
          tone="danger"
          title="Couldn't load the site content"
          action={
            <Button
              size="sm"
              variant="secondary"
              onClick={() => {
                setLoadError("");
                setAttempt((n) => n + 1);
              }}
            >
              <RotateCw aria-hidden />
              Retry
            </Button>
          }
        >
          {loadError}
        </Alert>
      ) : !content ? (
        <ListSkeleton rows={6} />
      ) : (
        <>
          <fieldset disabled={state.tone === "saving"} className="space-y-3">
            {[["general", general] as const, ...sections].map(([key, value]) => (
              <details key={key} className="group rounded-xl border border-dash-border bg-dash-surface" open={key === "general"}>
                <summary className="cursor-pointer rounded-xl px-5 py-4 text-[15px] font-semibold text-dash-fg hover:bg-dash-raised focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-dash-accent/60">
                  {labelFor(key)}
                  {HINTS[key] ? <span className="ml-3 text-[13px] font-normal text-dash-muted">{HINTS[key]}</span> : null}
                </summary>
                <div className="border-t border-dash-border p-5">
                  <Group
                    value={value as Record<string, unknown>}
                    onChange={(next) => edit((key === "general" ? next : { [key]: next }) as Partial<SiteContent>)}
                  />
                </div>
              </details>
            ))}
          </fieldset>

          <div className="sticky bottom-4 z-10 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-dash-border-strong bg-dash-surface px-4 py-3">
            <p
              role="status"
              className={
                state.tone === "error"
                  ? "text-[13px] text-dash-danger"
                  : state.tone === "dirty"
                    ? "text-[13px] text-dash-warning"
                    : "text-[13px] text-dash-muted"
              }
            >
              {state.message}
            </p>
            <Button onClick={() => void save()} disabled={state.tone === "saving"}>
              Save changes
            </Button>
          </div>
        </>
      )}
    </div>
  );
}
