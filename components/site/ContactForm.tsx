"use client";

import { useState } from "react";
import { ArrowRight } from "lucide-react";

import { MoreLink } from "@/components/site/ui";

const TYPES = ["Freelance / Contract project", "Full-time role", "Collaboration / Startup", "Just saying hi"];

export default function ContactForm({ more = false }: { more?: boolean }) {
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState("");

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    setStatus("sending");
    setError("");
    try {
      const response = await fetch("/api/public/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(Object.fromEntries(new FormData(form))),
      });
      const result = await response.json().catch(() => null);
      // `saved` means the message is in the dashboard inbox even though the notification email failed.
      if (!response.ok && !result?.saved) throw new Error(result?.error ?? "The message was not sent. Please try again.");
      form.reset();
      setStatus("sent");
    } catch (reason) {
      setError(reason instanceof TypeError ? "No connection. Check your network and try again." : (reason as Error).message);
      setStatus("idle");
    }
  }

  const label = "mb-2 block text-sm font-medium";
  return (
    <form onSubmit={submit} className="self-start rounded-2xl border border-line bg-card p-5 shadow-[0_20px_60px_rgb(8_12_18/0.07)] sm:p-8">
      <div className="flex items-center justify-between gap-4">
        <h2 className="text-lg font-bold tracking-tight sm:text-2xl">Send a message</h2>
        {more ? <MoreLink href="/contact" about="getting in touch" /> : null}
      </div>
      <div className="mt-7 grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="name" className={label}>Name</label>
          <input id="name" name="name" required autoComplete="name" placeholder="Your name" className="field" />
        </div>
        <div>
          <label htmlFor="email" className={label}>Email</label>
          <input id="email" name="email" type="email" required autoComplete="email" placeholder="you@company.com" className="field" />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="subject" className={label}>Type of engagement</label>
          <select id="subject" name="subject" required defaultValue="" className="field">
            <option value="" disabled>Select one…</option>
            {TYPES.map((type) => (
              <option key={type}>{type}</option>
            ))}
          </select>
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="message" className={label}>Message</label>
          <textarea id="message" name="message" required rows={5} placeholder="The project, role, or idea…" className="field resize-y" />
        </div>
      </div>
      <button type="submit" disabled={status === "sending"} className="btn mt-5 w-full">
        {status === "sending" ? "Sending…" : "Send message"}
        <ArrowRight className="size-4" aria-hidden />
      </button>
      <p role="status" className="mt-3 text-sm text-open empty:hidden">
        {status === "sent" ? "Message sent. I'll reply by email." : ""}
      </p>
      <p role="alert" className="mt-3 text-sm text-dash-danger empty:hidden">{error}</p>
    </form>
  );
}
