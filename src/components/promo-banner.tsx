import type { PromoBannerData } from "@/lib/cms";

export function PromoBanner({ banner, className = "" }: { banner: PromoBannerData; className?: string }) {
  if (!banner.enabled || !banner.title) return null;

  const rel = banner.sponsored ? "sponsored nofollow noopener noreferrer" : "noopener noreferrer";

  return (
    <aside
      className={`flex flex-col gap-5 rounded-2xl border border-gold-500/35 bg-gradient-to-r from-sand-100 via-white to-sand-100 p-6 shadow-sm sm:flex-row sm:items-center sm:justify-between ${className}`}
    >
      <div className="flex items-start gap-4">
        {banner.imageUrl && (
          <img
            src={banner.imageUrl}
            alt={banner.title}
            className="h-16 w-16 shrink-0 rounded-xl object-cover"
          />
        )}
        <div>
          {banner.badge && (
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-gold-600">
              {banner.badge}
            </p>
          )}
          <p className="mt-1 font-serif text-lg font-bold text-ink-900">{banner.title}</p>
          {banner.description && (
            <p className="mt-1 text-sm leading-6 text-ink-700">{banner.description}</p>
          )}
        </div>
      </div>
      {banner.ctaUrl && (
        <a
          href={banner.ctaUrl}
          target="_blank"
          rel={rel}
          className="shrink-0 rounded-xl bg-teal-700 px-5 py-2.5 text-center text-sm font-semibold text-white shadow-sm transition hover:bg-teal-800"
        >
          {banner.ctaLabel || "Learn more"}
        </a>
      )}
    </aside>
  );
}
