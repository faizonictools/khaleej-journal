import Link from "next/link";
import type { CmsPostSummary } from "@/lib/cms";
import { coverClass, formatDate } from "@/lib/shared";

export function PostCard({ post }: { post: CmsPostSummary }) {
  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-ink-900/10 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg">
      <Link href={`/blog/${post.slug}`} className="block">
        <div
          className={`relative flex h-44 items-center justify-center overflow-hidden bg-gradient-to-br ${coverClass(post.coverTheme)}`}
        >
          {post.coverImage ? (
            <img
              src={post.coverImage}
              alt={post.coverImageAlt || post.title}
              className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
            />
          ) : (
            <>
              <div className="pattern-geo absolute inset-0 opacity-70" />
              <span className="relative text-6xl drop-shadow-lg transition group-hover:scale-110">
                {post.coverEmoji}
              </span>
            </>
          )}
          {post.isSponsored && post.sponsorLabel && (
            <span className="absolute right-3 top-3 rounded-full bg-black/50 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur">
              {post.sponsorLabel}
            </span>
          )}
        </div>
      </Link>
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between gap-3 text-xs text-ink-500">
          <Link
            href={`/blog?category=${post.categorySlug}`}
            className="font-semibold uppercase tracking-wider text-teal-700 hover:underline"
          >
            {post.categoryName}
          </Link>
          <span>{post.readMinutes} min read</span>
        </div>
        <h3 className="mt-3 font-serif text-xl font-bold leading-snug text-ink-900">
          <Link href={`/blog/${post.slug}`} className="hover:text-teal-700">
            {post.title}
          </Link>
        </h3>
        <p className="mt-2 line-clamp-3 text-sm leading-6 text-ink-700">{post.excerpt}</p>
        <div className="mt-auto flex items-center justify-between pt-5 text-xs text-ink-500">
          <span>{post.authorName}</span>
          <span>{formatDate(post.publishedAt)}</span>
        </div>
      </div>
    </article>
  );
}
