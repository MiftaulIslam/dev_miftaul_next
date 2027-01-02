"use client";

import { useEffect, useState } from "react";
import { RotateCw } from "lucide-react";

import { requestJson } from "@/components/dashboard/api";
import { FieldSettings, Group, labelFor, type FieldConfig } from "@/components/dashboard/fields";
import { Alert } from "@/components/ui/dashboard/Alert";
import { Button } from "@/components/ui/dashboard/Button";
import { PageHeader } from "@/components/ui/dashboard/PageHeader";
import { ListSkeleton } from "@/components/ui/dashboard/Skeleton";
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

const FIELDS: FieldConfig = { labels: LABELS, hints: LIST_HINTS, blanks: BLANK_ITEMS, long: ["text", "details", "answer"] };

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
          <FieldSettings value={FIELDS}>
          <fieldset disabled={state.tone === "saving"} className="space-y-3">
            {[["general", general] as const, ...sections].map(([key, value]) => (
              <details key={key} className="group rounded-xl border border-dash-border bg-dash-surface" open={key === "general"}>
                <summary className="cursor-pointer rounded-xl px-5 py-4 text-[15px] font-semibold text-dash-fg hover:bg-dash-raised focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-dash-accent/60">
                  {labelFor(key, LABELS)}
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
          </FieldSettings>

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
