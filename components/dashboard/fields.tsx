"use client";

import { createContext, useContext, useState } from "react";
import { Reorder } from "framer-motion";
import { Plus, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/dashboard/Button";
import { ImageUpload } from "@/components/ui/dashboard/ImageUpload";
import { Input } from "@/components/ui/dashboard/Input";
import { Select } from "@/components/ui/dashboard/Select";
import { SortableItem } from "@/components/ui/dashboard/SortableItem";
import { Textarea } from "@/components/ui/dashboard/Textarea";
import { ICONS } from "@/components/site/icons";
import { cn } from "@/lib/cn";

/** What the controls need to know beyond the value's shape, by field name. */
export type FieldConfig = {
  labels: Record<string, string>;
  hints: Record<string, string>;
  /** What "Add" puts in each list. */
  blanks: Record<string, unknown>;
  /** Text that gets several lines. */
  long: string[];
  /** Text with a fixed set of values. */
  options?: Record<string, string[]>;
  /** Number limits and unit. */
  ranges?: Record<string, [number, number, string]>;
  /** Lists whose rows can't be removed. */
  fixed?: string[];
  /** Fields without a control. */
  skip?: string[];
  /** One column, for a side panel. */
  narrow?: boolean;
};

const Settings = createContext<FieldConfig>({ labels: {}, hints: {}, blanks: {}, long: [] });
export const FieldSettings = Settings.Provider;

export const labelFor = (key: string, labels: FieldConfig["labels"]) => labels[key] ?? key.charAt(0).toUpperCase() + key.slice(1);

type FieldProps = { name: string; value: unknown; onChange: (next: unknown) => void };

/** What a closed row is called: its title or question, else the first text in it. */
const nameOf = (entry: Record<string, unknown>) =>
  String(entry.title || entry.question || Object.entries(entry).find(([key, v]) => v && typeof v === "string" && !["icon", "link"].includes(key))?.[1] || "Untitled");

/** A list in the order the site shows it. Rows drag by their grip; a row with several fields opens to edit them. */
function ListField({ name, value, onChange }: FieldProps & { value: unknown[] }) {
  const { labels, hints, blanks, long, fixed, narrow } = useContext(Settings);
  const label = labelFor(name, labels);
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
    <fieldset className={narrow ? "min-w-0 space-y-3" : "min-w-0 space-y-3 md:col-span-2"}>
      <legend className="text-[13px] font-medium text-dash-fg-2">{label}</legend>
      {hints[name] ? <p className="text-[13px] text-dash-muted">{hints[name]}</p> : null}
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
                      {long.includes(name) ? (
                        <Textarea aria-label={`${label} ${index + 1}`} rows={narrow ? 4 : 3} className="min-h-0" value={entry} onChange={(e) => replace(e.target.value)} />
                      ) : (
                        <Input aria-label={`${label} ${index + 1}`} value={entry} onChange={(e) => replace(e.target.value)} />
                      )}
                    </div>
                  ) : (
                    <details className="min-w-0 flex-1" open={keys[index] === added || undefined}>
                      <summary className="flex min-h-11 items-center rounded-md px-2 text-sm font-medium text-dash-fg hover:bg-dash-raised focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-dash-accent/60">
                        <span className="truncate">{title}</span>
                      </summary>
                      {/* In a side panel the form also uses the room under the grip and the remove button. */}
                      <div className={cn("px-2 pb-4 pt-3", narrow && "-ml-9", narrow && !fixed?.includes(name) && "-mr-11")}>
                        <Group value={entry as Record<string, unknown>} onChange={replace} />
                      </div>
                    </details>
                  )}
                  {fixed?.includes(name) ? null : <Button
                    variant="ghost"
                    className="h-11"
                    aria-label={`Remove ${title}`}
                    onClick={() => {
                      setKeys(keys.filter((_, i) => i !== index));
                      onChange(value.filter((_, i) => i !== index));
                    }}
                  >
                    <Trash2 aria-hidden />
                  </Button>}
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
          onChange([...value, structuredClone(blanks[name])]);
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
  const { labels, long, options, ranges, skip, narrow } = useContext(Settings);
  const label = labelFor(name, labels);

  if (skip?.includes(name)) return null;
  if (Array.isArray(value)) return <ListField name={name} value={value} onChange={onChange} />;

  if (typeof value === "boolean") {
    return (
      <label className={cn("flex min-h-9 cursor-pointer items-center gap-2 text-sm text-dash-fg-2", !narrow && "md:col-span-2")}>
        <input type="checkbox" checked={value} onChange={(e) => onChange(e.target.checked)} className="size-4 accent-dash-accent" />
        {label}
      </label>
    );
  }

  if (typeof value === "number") {
    const [min, max, unit] = ranges?.[name] ?? [0, 100, ""];
    return (
      <label className="block space-y-1.5">
        <span className="flex justify-between text-[13px] font-medium text-dash-fg-2">
          {label}
          <span className="tabular-nums text-dash-muted">{value}{unit}</span>
        </span>
        <input type="range" min={min} max={max} value={value} onChange={(e) => onChange(Number(e.target.value))} className="h-9 w-full cursor-pointer accent-dash-accent" />
      </label>
    );
  }

  const text = String(value ?? "");
  if (["image", "heroImage", "brandLogo", "logo", "photo"].includes(name)) {
    return (
      <div className={narrow ? undefined : "md:col-span-2"}>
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
  if (options?.[name]) {
    return (
      <Select label={label} value={text} onChange={(e) => onChange(e.target.value)}>
        {options[name].map((option) => (
          <option key={option} value={option}>
            {labelFor(option, labels)}
          </option>
        ))}
      </Select>
    );
  }
  if (long.includes(name)) {
    return (
      <div className={narrow ? undefined : "md:col-span-2"}>
        <Textarea label={label} rows={3} value={text} onChange={(e) => onChange(e.target.value)} />
      </div>
    );
  }
  return <Input label={label} value={text} onChange={(e) => onChange(e.target.value)} />;
}

export function Group({ value, onChange }: { value: Record<string, unknown>; onChange: (next: Record<string, unknown>) => void }) {
  const { narrow } = useContext(Settings);
  return (
    <div className={narrow ? "grid gap-4" : "grid gap-4 md:grid-cols-2"}>
      {Object.entries(value).map(([key, entry]) => (
        <Field key={key} name={key} value={entry} onChange={(next) => onChange({ ...value, [key]: next })} />
      ))}
    </div>
  );
}
