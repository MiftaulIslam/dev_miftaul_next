import type { ReactNode } from "react";

import { cn } from "@/lib/cn";

type Tone = "neutral" | "accent" | "success" | "warning" | "danger";

const tones: Record<Tone, string> = {
  neutral: "border-dash-border-strong bg-dash-raised text-dash-fg-2",
  accent: "border-dash-accent/35 bg-dash-accent-soft text-dash-accent",
  success: "border-emerald-400/30 bg-emerald-400/10 text-dash-success",
  warning: "border-amber-400/30 bg-amber-400/10 text-dash-warning",
  danger: "border-red-400/30 bg-red-400/10 text-dash-danger",
};

export function Badge({ tone = "neutral", children, className }: { tone?: Tone; children: ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex h-6 items-center gap-1 rounded-md border px-2 text-xs font-medium whitespace-nowrap [&_svg]:size-3.5",
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
