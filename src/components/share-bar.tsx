"use client";

import { useState } from "react";

type Props = {
  title: string;
  /** Optional site-relative path (e.g. "/") to share instead of the current page URL. */
  path?: string;
  variant?: "light" | "dark";
  label?: string;
};

export function ShareBar({ title, path, variant = "light", label = "Share" }: Props) {
  const [copied, setCopied] = useState(false);

  function getTargetUrl() {
    if (path) return new URL(path, window.location.origin).toString();
    return window.location.href;
  }

  async function copyLink() {
    const url = getTargetUrl();
    let ok = false;
    try {
      await navigator.clipboard.writeText(url);
      ok = true;
    } catch {
      // Fallback for restricted contexts (e.g. embedded preview iframes).
      try {
        const input = document.createElement("textarea");
        input.value = url;
        input.setAttribute("readonly", "");
        input.style.position = "fixed";
        input.style.opacity = "0";
        document.body.appendChild(input);
        input.select();
        ok = document.execCommand("copy");
        document.body.removeChild(input);
      } catch {
        ok = false;
      }
    }
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    }
  }

  function shareWhatsApp() {
    const url = encodeURIComponent(getTargetUrl());
    const text = encodeURIComponent(title);
    window.open(`https://wa.me/?text=${text}%20${url}`, "_blank", "noopener,noreferrer");
  }

  function shareX() {
    const url = encodeURIComponent(getTargetUrl());
    const text = encodeURIComponent(title);
    window.open(`https://x.com/intent/tweet?text=${text}&url=${url}`, "_blank", "noopener,noreferrer");
  }

  function shareLinkedIn() {
    const url = encodeURIComponent(getTargetUrl());
    window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${url}`, "_blank", "noopener,noreferrer");
  }

  const isDark = variant === "dark";
  const btn = isDark
    ? "rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-xs font-medium text-teal-50 transition hover:border-gold-300 hover:text-gold-300"
    : "rounded-full border border-ink-900/15 bg-white px-3.5 py-1.5 text-xs font-medium text-ink-700 transition hover:border-teal-600 hover:text-teal-700";
  const labelClass = isDark
    ? "mr-1 text-xs font-semibold uppercase tracking-wider text-gold-300"
    : "mr-1 text-xs font-semibold uppercase tracking-wider text-ink-500";

  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className={labelClass}>{label}</span>
      <button type="button" onClick={copyLink} className={btn}>
        {copied ? "✓ Link copied" : "Copy link"}
      </button>
      <button type="button" onClick={shareWhatsApp} className={btn}>
        WhatsApp
      </button>
      <button type="button" onClick={shareX} className={btn}>
        X
      </button>
      <button type="button" onClick={shareLinkedIn} className={btn}>
        LinkedIn
      </button>
    </div>
  );
}
