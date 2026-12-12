import type { Metadata } from "next";
import Link from "next/link";
import { PostCard } from "@/components/post-card";
import { PromoBanner } from "@/components/promo-banner";
import { getBlogPageSettings, getCategories, getPromoSlots, getPublishedPosts } from "@/lib/cms";

export const dynamic = "force-dynamic";

type Props = {
  searchParams: Promise<{ category?: string; q?: string; tag?: string; sort?: string }>;
};

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const [{ category = "" }, settings, categories] = await Promise.all([
    searchParams,
    getBlogPageSettings(),
    getCategories(),
  ]);
  const active = categories.find((c) => c.slug === category);
  if (active) {
    return {
      title: active.seoTitle || `${active.name} guides`,
      description: active.seoDescription || active.description,
    };
  }
  return {
    title: settings.seoTitle,
    description: settings.seoDescription,
  };
}

export default async function BlogIndexPage({ searchParams }: Props) {
  const [{ category = "", q = "", tag = "", sort = "latest" }, settings, categories, promos] =
    await Promise.all([searchParams, getBlogPageSettings(), getCategories(), getPromoSlots()]);

  const activeCategoryObj = categories.find((c) => c.slug === category) ?? null;
  const activeCategory = activeCategoryObj?.slug ?? "";
  const activeSort = sort === "popular" ? "popular" : "latest";

  const posts = await getPublishedPosts({
    category: activeCategory || undefined,
    q: q || undefined,
    tag: tag || undefined,
    sort: activeSort,
  });

  const pillBase = "rounded-full border px-4 py-2 text-sm font-medium transition";
  const activePill = "border-teal-700 bg-teal-700 text-white";
  const idlePill = "border-ink-900/15 bg-white text-ink-700 hover:border-teal-600 hover:text-teal-700";

  function buildHref(next: { category?: string; q?: string; tag?: string; sort?: string }) {
    const params = new URLSearchParams();
    const cat = next.category ?? activeCategory;
    const query = next.q ?? q;
    const t = next.tag ?? tag;
    const s = next.sort ?? activeSort;
    if (cat) params.set("category", cat);
    if (query) params.set("q", query);
    if (t) params.set("tag", t);
    if (s === "popular") params.set("sort", "popular");
    const qs = params.toString();
    return qs ? `/blog?${qs}` : "/blog";
  }

  return (
    <main className="mx-auto max-w-6xl px-6 py-14">
      <header className="max-w-2xl">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-teal-700">
          {activeCategoryObj ? activeCategoryObj.name : settings.eyebrow}
        </p>
        <h1 className="mt-2 font-serif text-4xl font-bold text-ink-900 md:text-5xl">
          {activeCategoryObj ? `${activeCategoryObj.name} guides` : settings.heading}
        </h1>
        <p className="mt-4 text-ink-700">
          {activeCategoryObj ? activeCategoryObj.description : settings.subtitle}
        </p>
      </header>

      <div className="mt-10 flex flex-col gap-5 rounded-2xl border border-ink-900/10 bg-white p-5 shadow-sm">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <form action="/blog" className="flex w-full gap-3 md:max-w-md">
            {activeCategory && <input type="hidden" name="category" value={activeCategory} />}
            {activeSort === "popular" && <input type="hidden" name="sort" value="popular" />}
            <input
              name="q"
              defaultValue={q}
              placeholder={settings.searchPlaceholder}
              className="w-full rounded-xl border border-ink-900/15 px-4 py-2.5 text-sm outline-none focus:border-teal-600 focus:ring-4 focus:ring-teal-600/20"
            />
            <button
              type="submit"
              className="rounded-xl bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-800"
            >
              {settings.searchButtonLabel}
            </button>
          </form>

          <div className="flex items-center gap-2 text-xs font-medium">
            <span className="text-ink-500">Sort:</span>
            <Link
              href={buildHref({ sort: "latest" })}
              className={`rounded-lg px-3 py-1.5 ${
                activeSort === "latest" ? "bg-sand-200 text-ink-900" : "text-ink-500 hover:bg-sand-100"
              }`}
            >
              Latest
            </Link>
            <Link
              href={buildHref({ sort: "popular" })}
              className={`rounded-lg px-3 py-1.5 ${
                activeSort === "popular" ? "bg-sand-200 text-ink-900" : "text-ink-500 hover:bg-sand-100"
              }`}
            >
              Most read
            </Link>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 border-t border-ink-900/10 pt-4">
          <Link href={buildHref({ category: "" })} className={`${pillBase} ${!activeCategory ? activePill : idlePill}`}>
            All
          </Link>
          {categories.map((c) => (
            <Link
              key={c.slug}
              href={buildHref({ category: c.slug })}
              className={`${pillBase} ${activeCategory === c.slug ? activePill : idlePill}`}
            >
              {c.name}
            </Link>
          ))}
        </div>
      </div>

      {promos.blogIndexBanner.enabled && (
        <PromoBanner banner={promos.blogIndexBanner} className="mt-8" />
      )}

      <div className="mt-8 flex flex-wrap items-center gap-3 text-sm text-ink-500">
        <span>
          {posts.length} {posts.length === 1 ? "article" : "articles"}
          {q ? ` matching “${q}”` : ""}
        </span>
        {tag && (
          <Link
            href={buildHref({ tag: "" })}
            className="inline-flex items-center gap-1.5 rounded-full bg-sand-200 px-3 py-1 text-xs font-medium text-ink-900 hover:bg-sand-100"
          >
            #{tag} <span aria-hidden>×</span>
          </Link>
        )}
      </div>

      {posts.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-dashed border-ink-900/20 bg-white p-12 text-center">
          <p className="font-serif text-2xl font-bold text-ink-900">{settings.emptyTitle}</p>
          <p className="mt-2 text-ink-700">{settings.emptyDescription}</p>
          <Link href="/blog" className="mt-6 inline-block font-semibold text-teal-700 hover:underline">
            {settings.clearFiltersLabel}
          </Link>
        </div>
      ) : (
        <div className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {posts.map((post) => (
            <PostCard key={post.slug} post={post} />
          ))}
        </div>
      )}
    </main>
  );
}
