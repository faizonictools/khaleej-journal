import Link from "next/link";
import { NewsletterForm } from "@/components/newsletter-form";
import { PostCard } from "@/components/post-card";
import { PromoBanner } from "@/components/promo-banner";
import { SmartLink } from "@/components/smart-link";
import {
  getCategories,
  getCategoryCounts,
  getFeaturedPost,
  getHomepage,
  getPromoSlots,
  getPublishedPosts,
} from "@/lib/cms";
import { coverClass, formatDate } from "@/lib/shared";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [home, featured, categories, counts, promos] = await Promise.all([
    getHomepage(),
    getFeaturedPost(),
    getCategories(),
    getCategoryCounts(),
    getPromoSlots(),
  ]);

  const [latest, popular] = await Promise.all([
    getPublishedPosts({ limit: home.latestSection.count + 1 }),
    getPublishedPosts({
      sort: "popular",
      limit: Math.max(home.trendingSection.count, home.hero.popularBoxCount),
    }),
  ]);

  const latestWithoutFeatured = latest
    .filter((p) => p.slug !== featured?.slug)
    .slice(0, home.latestSection.count);
  const totalPublished = Object.values(counts).reduce((a, b) => a + b, 0);

  const heroStats = home.hero.stats.map((s, idx) => {
    if (!home.hero.useLiveStats) return s;
    if (idx === 0) return { ...s, value: `${totalPublished}+` };
    if (idx === 1) return { ...s, value: String(categories.length) };
    return s;
  });

  return (
    <main>
      {/* Hero */}
      <section className="relative isolate overflow-hidden bg-ink-900 text-white">
        <img
          src={home.hero.backgroundImage}
          alt={home.hero.backgroundImageAlt}
          className="absolute inset-0 -z-10 h-full w-full object-cover opacity-40"
        />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-ink-900 via-ink-900/80 to-transparent" />
        <div className="mx-auto grid max-w-6xl gap-12 px-6 py-20 md:grid-cols-5 md:py-28">
          <div className="md:col-span-3">
            {home.hero.eyebrow && (
              <p className="inline-flex items-center gap-2 rounded-full border border-gold-300/40 bg-white/5 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-gold-300">
                {home.hero.eyebrow}
              </p>
            )}
            <h1 className="mt-6 font-serif text-5xl font-bold leading-[1.05] md:text-6xl">
              {home.hero.headline}{" "}
              {home.hero.headlineHighlight && (
                <span className="text-gold-300">{home.hero.headlineHighlight}</span>
              )}
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-8 text-slate-200">{home.hero.subtitle}</p>
            <div className="mt-9 flex flex-wrap gap-4">
              {home.hero.primaryCtaLabel && (
                <SmartLink
                  href={home.hero.primaryCtaHref}
                  className="rounded-xl bg-gold-500 px-6 py-3.5 font-semibold text-ink-900 shadow-lg hover:bg-gold-300"
                >
                  {home.hero.primaryCtaLabel}
                </SmartLink>
              )}
              {home.hero.secondaryCtaLabel && (
                <SmartLink
                  href={home.hero.secondaryCtaHref}
                  className="rounded-xl border border-white/30 px-6 py-3.5 font-semibold text-white hover:bg-white/10"
                >
                  {home.hero.secondaryCtaLabel}
                </SmartLink>
              )}
            </div>
          </div>

          <div className="flex flex-col justify-end gap-4 md:col-span-2">
            {home.hero.popularBoxEnabled && popular.length > 0 && (
              <div className="rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur">
                <p className="text-xs uppercase tracking-wider text-gold-300">{home.hero.popularBoxTitle}</p>
                <ul className="mt-3 space-y-2.5 text-sm text-slate-200">
                  {popular.slice(0, home.hero.popularBoxCount).map((p) => (
                    <li key={p.slug}>
                      <Link href={`/blog/${p.slug}`} className="line-clamp-1 hover:text-gold-300">
                        • {p.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {heroStats.length > 0 && (
              <div className="grid grid-cols-3 gap-3 text-center">
                {heroStats.slice(0, 3).map((s, idx) => (
                  <Stat key={`${s.label}-${idx}`} value={s.value} label={s.label} />
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Featured */}
      {home.featuredSection.enabled && featured && (
        <section className="mx-auto max-w-6xl px-6 py-16">
          <div className="mb-8 flex items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-teal-700">
                {home.featuredSection.eyebrow}
              </p>
              <h2 className="mt-2 font-serif text-3xl font-bold text-ink-900">
                {home.featuredSection.heading}
              </h2>
            </div>
          </div>
          <Link
            href={`/blog/${featured.slug}`}
            className="group grid overflow-hidden rounded-3xl border border-ink-900/10 bg-white shadow-md transition hover:shadow-xl md:grid-cols-5"
          >
            <div
              className={`relative flex min-h-64 items-center justify-center overflow-hidden bg-gradient-to-br md:col-span-2 ${coverClass(featured.coverTheme)}`}
            >
              {featured.coverImage ? (
                <img
                  src={featured.coverImage}
                  alt={featured.coverImageAlt || featured.title}
                  className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                />
              ) : (
                <>
                  <div className="pattern-geo absolute inset-0 opacity-70" />
                  <span className="relative text-8xl transition group-hover:scale-110">{featured.coverEmoji}</span>
                </>
              )}
            </div>
            <div className="p-8 md:col-span-3 md:p-10">
              <div className="flex flex-wrap items-center gap-3 text-xs">
                <span className="font-semibold uppercase tracking-wider text-teal-700">
                  {featured.categoryName}
                </span>
                <span className="rounded-full bg-gold-300/60 px-2.5 py-1 font-semibold text-ink-900">
                  {featured.isSponsored ? featured.sponsorLabel : home.featuredSection.defaultBadge}
                </span>
              </div>
              <h3 className="mt-4 font-serif text-3xl font-bold leading-tight text-ink-900 group-hover:text-teal-700">
                {featured.title}
              </h3>
              <p className="mt-4 leading-7 text-ink-700">{featured.excerpt}</p>
              <p className="mt-6 text-sm text-ink-500">
                {featured.authorName} · {formatDate(featured.publishedAt)} · {featured.readMinutes} min read
              </p>
            </div>
          </Link>
        </section>
      )}

      {/* Latest */}
      {home.latestSection.enabled && (
        <section className="mx-auto max-w-6xl px-6 pb-12">
          <div className="mb-8 flex items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-teal-700">
                {home.latestSection.eyebrow}
              </p>
              <h2 className="mt-2 font-serif text-3xl font-bold text-ink-900">
                {home.latestSection.heading}
              </h2>
            </div>
            <Link href="/blog" className="hidden text-sm font-semibold text-teal-700 hover:underline sm:block">
              {home.latestSection.viewAllLabel}
            </Link>
          </div>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {latestWithoutFeatured.map((post) => (
              <PostCard key={post.slug} post={post} />
            ))}
          </div>
          <div className="mt-8 text-center sm:hidden">
            <Link href="/blog" className="text-sm font-semibold text-teal-700 hover:underline">
              {home.latestSection.viewAllLabel}
            </Link>
          </div>
        </section>
      )}

      {/* Optional Promo / Partner Banner (hidden unless enabled in Keystatic) */}
      {promos.homepageBanner.enabled && (
        <section className="mx-auto max-w-6xl px-6 pb-12">
          <PromoBanner banner={promos.homepageBanner} />
        </section>
      )}

      {/* Most Read */}
      {home.trendingSection.enabled && popular.length > 0 && (
        <section className="border-y border-ink-900/10 bg-sand-100/70">
          <div className="mx-auto max-w-6xl px-6 py-16">
            <div className="mb-8 flex items-end justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-teal-700">
                  {home.trendingSection.eyebrow}
                </p>
                <h2 className="mt-2 font-serif text-3xl font-bold text-ink-900">
                  {home.trendingSection.heading}
                </h2>
              </div>
              <Link href="/blog?sort=popular" className="text-sm font-semibold text-teal-700 hover:underline">
                {home.trendingSection.viewAllLabel}
              </Link>
            </div>
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
              {popular.slice(0, home.trendingSection.count).map((post, idx) => (
                <Link
                  key={post.slug}
                  href={`/blog/${post.slug}`}
                  className="group flex flex-col rounded-2xl border border-ink-900/10 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
                >
                  <span className="font-serif text-3xl font-bold text-gold-500">
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                  <span className="mt-3 text-[11px] font-semibold uppercase tracking-wider text-teal-700">
                    {post.categoryName}
                  </span>
                  <h3 className="mt-1.5 font-serif text-lg font-bold leading-snug text-ink-900 group-hover:text-teal-700">
                    {post.title}
                  </h3>
                  <p className="mt-auto pt-4 text-xs text-ink-500">{post.readMinutes} min read</p>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Topics */}
      {home.topicsSection.enabled && (
        <section id="topics" className="mx-auto max-w-6xl scroll-mt-24 px-6 py-16">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-teal-700">
            {home.topicsSection.eyebrow}
          </p>
          <h2 className="mt-2 font-serif text-3xl font-bold text-ink-900">{home.topicsSection.heading}</h2>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {categories.map((c) => {
              const total = counts[c.slug] ?? 0;
              return (
                <Link
                  key={c.slug}
                  href={`/blog?category=${c.slug}`}
                  className="group flex flex-col justify-between rounded-2xl border border-ink-900/10 bg-white p-5 shadow-sm transition hover:border-teal-600 hover:shadow-md"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-ink-900 group-hover:text-teal-700">{c.name}</span>
                      <span
                        aria-hidden
                        className="text-ink-500 transition group-hover:translate-x-0.5 group-hover:text-teal-700"
                      >
                        →
                      </span>
                    </div>
                    <p className="mt-2 text-xs leading-5 text-ink-500">{c.description}</p>
                  </div>
                  <p className="mt-4 text-xs font-medium text-teal-700">
                    {total} {total === 1 ? "article" : "articles"}
                  </p>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {/* Newsletter CTA */}
      {home.newsletterSection.enabled && (
        <section id="newsletter" className="mx-auto max-w-6xl scroll-mt-24 px-6 pb-20">
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-teal-800 to-teal-700 p-10 text-white md:p-14">
            <div className="pattern-geo absolute inset-0 opacity-70" />
            <div className="relative grid gap-8 md:grid-cols-2 md:items-center">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold-300">
                  {home.newsletterSection.eyebrow}
                </p>
                <h2 className="mt-3 font-serif text-3xl font-bold md:text-4xl">
                  {home.newsletterSection.heading}
                </h2>
                <p className="mt-4 text-teal-50/90">{home.newsletterSection.description}</p>
              </div>
              <div>
                <NewsletterForm
                  variant="dark"
                  placeholder={home.newsletterSection.placeholder}
                  buttonLabel={home.newsletterSection.buttonLabel}
                />
              </div>
            </div>
          </div>
        </section>
      )}
    </main>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
      <p className="font-serif text-2xl font-bold text-gold-300">{value}</p>
      <p className="mt-1 text-xs text-slate-300">{label}</p>
    </div>
  );
}
