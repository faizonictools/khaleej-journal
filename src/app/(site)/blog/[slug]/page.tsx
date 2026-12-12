import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArticleBody } from "@/components/article-body";
import { NewsletterForm } from "@/components/newsletter-form";
import { PostCard } from "@/components/post-card";
import { PromoBanner } from "@/components/promo-banner";
import { ShareBar } from "@/components/share-bar";
import { ViewTracker } from "@/components/view-tracker";
import {
  getBlogPageSettings,
  getPostBySlug,
  getPromoSlots,
  getRelatedPosts,
  getSiteSettings,
} from "@/lib/cms";
import { coverClass, formatDate } from "@/lib/shared";
import { detectPublicSiteUrl } from "@/lib/site-url";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const [post, settings] = await Promise.all([getPostBySlug(slug), getSiteSettings()]);
  if (!post) return { title: "Article not found" };

  const title = post.seo.metaTitle || post.title;
  const description = post.seo.metaDescription || post.excerpt;
  const publicUrl = settings.seo.canonicalSiteUrl || detectPublicSiteUrl();
  const rawOg = post.seo.ogImageUrl || post.coverImage || settings.seo.defaultOgImageUrl;
  const ogImage = rawOg.startsWith("/") && publicUrl ? `${publicUrl}${rawOg}` : rawOg;

  return {
    title,
    description,
    ...(post.seo.canonicalUrl ? { alternates: { canonical: post.seo.canonicalUrl } } : {}),
    ...(post.seo.noIndex ? { robots: { index: false, follow: false } } : {}),
    openGraph: {
      title,
      description,
      type: "article",
      ...(publicUrl ? { url: `${publicUrl}/blog/${post.slug}` } : {}),
      publishedTime: new Date(post.publishedAt).toISOString(),
      authors: [post.authorName],
      images: [{ url: ogImage, width: 1200, height: 630, alt: post.coverImageAlt || title }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImage],
    },
  };
}

export default async function ArticlePage({ params }: Props) {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  if (!post) notFound();

  const [relatedPosts, blogSettings, promos] = await Promise.all([
    getRelatedPosts(post, 3),
    getBlogPageSettings(),
    getPromoSlots(),
  ]);

  const { articleSettings, inlineNewsletter } = blogSettings;

  return (
    <main>
      <ViewTracker slug={post.slug} />

      <header className={`relative overflow-hidden bg-gradient-to-br ${coverClass(post.coverTheme)} text-white`}>
        {post.coverImage ? (
          <>
            <img
              src={post.coverImage}
              alt={post.coverImageAlt || post.title}
              className="absolute inset-0 h-full w-full object-cover opacity-35"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-ink-900/80 via-ink-900/50 to-ink-900/40" />
          </>
        ) : (
          <div className="pattern-geo absolute inset-0 opacity-60" />
        )}
        <div className="relative mx-auto max-w-3xl px-6 pb-28 pt-16 text-center md:pt-20">
          <nav className="text-xs text-white/80">
            <Link href="/blog" className="hover:underline">
              Articles
            </Link>{" "}
            /{" "}
            <Link href={`/blog?category=${post.categorySlug}`} className="hover:underline">
              {post.categoryName}
            </Link>
          </nav>

          {post.isSponsored && post.sponsorLabel && (
            <div className="mt-5 flex justify-center">
              <span className="inline-flex items-center rounded-full bg-black/35 px-3 py-1 text-xs font-semibold text-gold-300 backdrop-blur">
                {post.sponsorLabel}
              </span>
            </div>
          )}

          <h1 className="mt-5 font-serif text-4xl font-bold leading-tight md:text-5xl">{post.title}</h1>
          <p className="mx-auto mt-5 max-w-2xl text-lg text-white/90">{post.excerpt}</p>
          <p className="mt-8 text-sm text-white/80">
            {post.authorName}
            {post.authorRole ? `, ${post.authorRole}` : ""} · {formatDate(post.publishedAt)} · {post.readMinutes} min
            read
          </p>
        </div>
      </header>

      <div className="mx-auto max-w-3xl px-6 pb-20">
        <div className="relative z-10 -mt-20 rounded-3xl border border-ink-900/10 bg-white p-8 shadow-xl md:p-12">
          <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-ink-900/10 pb-6">
            <div className="flex items-center gap-4">
              {post.authorAvatar ? (
                <img
                  src={post.authorAvatar}
                  alt={post.authorName}
                  className="h-14 w-14 rounded-full object-cover"
                />
              ) : (
                <span className="grid h-14 w-14 place-items-center rounded-full bg-sand-200 text-3xl">
                  {post.coverEmoji}
                </span>
              )}
              <div>
                <p className="font-semibold text-ink-900">{post.authorName}</p>
                <p className="text-sm text-ink-500">{post.authorRole || "Contributor"}</p>
              </div>
            </div>
            {articleSettings.showShareBar && (
              <ShareBar title={post.title} label={articleSettings.shareLabel} />
            )}
          </div>

          {post.isSponsored && (post.sponsorName || post.sponsorDisclosure) && (
            <div className="mb-8 rounded-2xl border border-gold-500/30 bg-sand-100 px-5 py-3.5 text-sm text-ink-700">
              <span className="font-semibold text-ink-900">{post.sponsorLabel}:</span>{" "}
              {post.sponsorDisclosure ? (
                <span>{post.sponsorDisclosure}</span>
              ) : (
                <>
                  Published in collaboration with{" "}
                  {post.sponsorUrl ? (
                    <a
                      href={post.sponsorUrl}
                      target="_blank"
                      rel="sponsored nofollow noopener noreferrer"
                      className="font-semibold text-teal-700 underline underline-offset-2 hover:text-teal-800"
                    >
                      {post.sponsorName}
                    </a>
                  ) : (
                    <span className="font-semibold text-ink-900">{post.sponsorName}</span>
                  )}
                  .
                </>
              )}
            </div>
          )}

          {promos.articleTopBanner.enabled && (
            <PromoBanner banner={promos.articleTopBanner} className="mb-8" />
          )}

          <ArticleBody
            node={post.contentNode}
            sponsorNofollow={post.isSponsored && post.sponsorNofollow}
          />

          {promos.articleBottomBanner.enabled && (
            <PromoBanner banner={promos.articleBottomBanner} className="mt-8" />
          )}

          {articleSettings.showTags && post.tags.length > 0 && (
            <div className="mt-8 flex flex-wrap gap-2">
              {post.tags.map((t) => (
                <Link
                  key={t}
                  href={`/blog?tag=${encodeURIComponent(t)}`}
                  className="rounded-full border border-ink-900/10 bg-sand-50 px-3 py-1 text-xs font-medium text-ink-700 hover:border-teal-600 hover:text-teal-700"
                >
                  #{t}
                </Link>
              ))}
            </div>
          )}

          <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-ink-900/10 pt-6">
            <Link
              href={`/blog?category=${post.categorySlug}`}
              className="rounded-full bg-sand-100 px-3.5 py-1.5 text-xs font-semibold text-teal-700 hover:bg-sand-200"
            >
              More in {post.categoryName}
            </Link>
            {articleSettings.showShareBar && (
              <ShareBar title={post.title} label={articleSettings.shareLabel} />
            )}
          </div>
        </div>

        {/* Author bio card */}
        {articleSettings.showAuthorBio && post.authorBio && (
          <section className="mt-8 flex flex-col gap-4 rounded-3xl border border-ink-900/10 bg-white p-6 shadow-sm sm:flex-row sm:items-center">
            {post.authorAvatar ? (
              <img
                src={post.authorAvatar}
                alt={post.authorName}
                className="h-16 w-16 shrink-0 rounded-full object-cover"
              />
            ) : (
              <span className="grid h-16 w-16 shrink-0 place-items-center rounded-full bg-sand-200 text-3xl">
                {post.authorEmoji}
              </span>
            )}
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-teal-700">Written by</p>
              <p className="font-serif text-lg font-bold text-ink-900">
                {post.authorSocialUrl ? (
                  <a
                    href={post.authorSocialUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-teal-700 hover:underline"
                  >
                    {post.authorName}
                  </a>
                ) : (
                  post.authorName
                )}
              </p>
              <p className="mt-1 text-sm leading-6 text-ink-700">{post.authorBio}</p>
            </div>
          </section>
        )}

        {/* Inline newsletter box */}
        {inlineNewsletter.enabled && (
          <section className="mt-8 rounded-3xl border border-ink-900/10 bg-sand-100 p-7 md:p-9">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-teal-700">
              {inlineNewsletter.eyebrow}
            </p>
            <h2 className="mt-2 font-serif text-2xl font-bold text-ink-900">{inlineNewsletter.heading}</h2>
            <p className="mt-2 text-sm leading-6 text-ink-700">{inlineNewsletter.description}</p>
            <div className="mt-5">
              <NewsletterForm
                variant="light"
                placeholder={inlineNewsletter.placeholder}
                buttonLabel={inlineNewsletter.buttonLabel}
              />
            </div>
          </section>
        )}

        <div className="mt-8 text-center">
          <Link href="/blog" className="text-sm font-semibold text-teal-700 hover:underline">
            {articleSettings.backToAllLabel}
          </Link>
        </div>
      </div>

      {relatedPosts.length > 0 && (
        <section className="border-t border-ink-900/10 bg-white/60">
          <div className="mx-auto max-w-6xl px-6 py-16">
            <h2 className="font-serif text-3xl font-bold text-ink-900">{articleSettings.relatedHeading}</h2>
            <div className="mt-8 grid gap-6 md:grid-cols-3">
              {relatedPosts.map((p) => (
                <PostCard key={p.slug} post={p} />
              ))}
            </div>
          </div>
        </section>
      )}
    </main>
  );
}
