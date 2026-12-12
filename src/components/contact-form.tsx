"use client";

import { useState, type FormEvent } from "react";
import { DEFAULT_INQUIRY_TYPES } from "@/lib/shared";

const inputClass =
  "mt-1.5 w-full rounded-xl border border-ink-900/15 bg-white px-4 py-3 text-sm text-ink-900 outline-none focus:border-teal-600 focus:ring-4 focus:ring-teal-600/20";

type Props = {
  topics?: { value: string; label: string }[];
  submitLabel?: string;
  successMessage?: string;
};

export function ContactForm({
  topics = DEFAULT_INQUIRY_TYPES,
  submitLabel = "Send message",
  successMessage = "Thank you for reaching out. Our editorial team has received your message.",
}: Props) {
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const options = topics.length > 0 ? topics : DEFAULT_INQUIRY_TYPES;

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    setBusy(true);
    setStatus(null);
    const payload = Object.fromEntries(new FormData(form).entries());

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setStatus({ type: "err", text: data.error ?? "Could not send your message." });
      } else {
        form.reset();
        setStatus({ type: "ok", text: successMessage });
      }
    } catch {
      setStatus({ type: "err", text: "Network error. Please try again." });
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="block text-sm font-medium text-ink-700">
          Your name
          <input name="name" required minLength={2} className={inputClass} placeholder="Amina Al Hashimi" />
        </label>
        <label className="block text-sm font-medium text-ink-700">
          Email address
          <input name="email" type="email" required className={inputClass} placeholder="you@example.ae" />
        </label>
      </div>

      <label className="block text-sm font-medium text-ink-700">
        Topic
        <select name="type" defaultValue={options[0]?.value ?? "general"} className={inputClass}>
          {options.map((t) => (
            <option key={t.value} value={t.value}>
              {t.label}
            </option>
          ))}
        </select>
      </label>

      <label className="block text-sm font-medium text-ink-700">
        Subject
        <input
          name="subject"
          required
          minLength={3}
          maxLength={160}
          className={inputClass}
          placeholder="How can we help?"
        />
      </label>

      <label className="block text-sm font-medium text-ink-700">
        Message
        <textarea
          name="message"
          required
          minLength={10}
          rows={6}
          className={inputClass}
          placeholder="Share your question, story tip, feedback or collaboration note…"
        />
      </label>

      {status && (
        <p
          role="status"
          className={`rounded-xl px-4 py-3 text-sm ${
            status.type === "ok" ? "bg-emerald-50 text-emerald-800" : "bg-red-50 text-red-700"
          }`}
        >
          {status.text}
        </p>
      )}

      <button
        type="submit"
        disabled={busy}
        className="w-full rounded-xl bg-teal-700 px-5 py-3 font-semibold text-white shadow-sm hover:bg-teal-800 disabled:opacity-60"
      >
        {busy ? "Sending…" : submitLabel}
      </button>
    </form>
  );
}
