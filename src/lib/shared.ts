// Shared, framework-agnostic helpers (safe to import from client and server).

export const DEFAULT_OG_IMAGE =
  "https://images.pexels.com/photos/10518326/pexels-photo-10518326.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=630&w=1200";

export const DEFAULT_INQUIRY_TYPES = [
  { value: "general", label: "General question" },
  { value: "editorial", label: "Editorial feedback or correction" },
  { value: "guest-post", label: "Contribute an article" },
  { value: "partnership", label: "Business or collaboration inquiry" },
];

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 90);
}

export function formatDate(value: Date | string | null | undefined): string {
  if (!value) return "";
  const d = typeof value === "string" ? new Date(value) : value;
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

export function formatNumber(value: number): string {
  return value.toLocaleString("en-AE");
}

/** Validates an optional http/https URL, returning null if empty or unsafe. */
export function sanitizeHttpUrl(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "http:" || parsed.protocol === "https:") {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

/** Returns true when an href points outside this site (http/https/mailto/tel). */
export function isExternalHref(href: string): boolean {
  return /^(https?:|mailto:|tel:)/i.test(href.trim());
}

/** Validates a 6-digit hex color; returns fallback otherwise. */
export function sanitizeHexColor(value: string | null | undefined, fallback: string): string {
  if (!value) return fallback;
  const trimmed = value.trim();
  return /^#[0-9a-fA-F]{6}$/.test(trimmed) ? trimmed : fallback;
}

export const COVER_THEMES: Record<string, string> = {
  teal: "from-teal-700 via-teal-600 to-emerald-400",
  gold: "from-amber-700 via-amber-500 to-yellow-300",
  sunset: "from-orange-600 via-rose-500 to-fuchsia-500",
  night: "from-slate-900 via-indigo-800 to-sky-600",
  desert: "from-yellow-800 via-orange-400 to-amber-200",
  sea: "from-sky-800 via-cyan-600 to-teal-300",
};

export function coverClass(theme: string): string {
  return COVER_THEMES[theme] ?? COVER_THEMES.teal;
}
