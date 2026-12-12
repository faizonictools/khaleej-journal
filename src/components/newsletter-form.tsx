"use client";

import { useState, type FormEvent } from "react";

type Props = {
  variant?: "dark" | "light";
  placeholder?: string;
  buttonLabel?: string;
};

export function NewsletterForm({
  variant = "dark",
  placeholder = "Enter your email address",
  buttonLabel = "Join the digest",
}: Props) {
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setStatus(null);
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setStatus({ type: "err", text: data.error ?? "Could not save your email. Please try again." });
      } else {
        setEmail("");
        setStatus({ type: "ok", text: "You're on the list! Watch your inbox for our weekly UAE digest." });
      }
    } catch {
      setStatus({ type: "err", text: "Network error. Please try again." });
    } finally {
      setBusy(false);
    }
  }

  const isDark = variant === "dark";

  return (
    <div>
      <form onSubmit={onSubmit} className="flex flex-col gap-3 sm:flex-row">
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder={placeholder}
          aria-label="Email address"
          className={`flex-1 rounded-xl px-4 py-3.5 text-sm outline-none ${
            isDark
              ? "border border-white/25 bg-white/10 text-white placeholder:text-teal-100/70 focus:border-gold-300 focus:ring-4 focus:ring-gold-300/20"
              : "border border-ink-900/15 bg-white text-ink-900 placeholder:text-ink-500 focus:border-teal-600 focus:ring-4 focus:ring-teal-600/20"
          }`}
        />
        <button
          type="submit"
          disabled={busy}
          className={`rounded-xl px-6 py-3.5 text-sm font-semibold shadow-sm transition disabled:opacity-60 ${
            isDark
              ? "bg-gold-500 text-ink-900 hover:bg-gold-300"
              : "bg-teal-700 text-white hover:bg-teal-800"
          }`}
        >
          {busy ? "Joining…" : buttonLabel}
        </button>
      </form>
      {status && (
        <p
          role="status"
          className={`mt-3 text-sm ${
            status.type === "ok"
              ? isDark
                ? "text-gold-300"
                : "text-emerald-700"
              : isDark
                ? "text-rose-200"
                : "text-red-600"
          }`}
        >
          {status.text}
        </p>
      )}
    </div>
  );
}
