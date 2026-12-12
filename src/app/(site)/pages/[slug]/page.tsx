import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArticleBody } from "@/components/article-body";
import { getCustomPageBySlug } from "@/lib/cms";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const page = await getCustomPageBySlug(slug);
  if (!page) return { title: "Page not found" };
  return {
    title: page.seoTitle,
    description: page.seoDescription,
  };
}

export default async function CustomPage({ params }: Props) {
  const { slug } = await params;
  const page = await getCustomPageBySlug(slug);
  if (!page) notFound();

  return (
    <main className="mx-auto max-w-3xl px-6 py-16">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-teal-700">{page.eyebrow}</p>
      <h1 className="mt-3 font-serif text-4xl font-bold text-ink-900">{page.title}</h1>
      {page.subtitle && <p className="mt-3 text-lg text-ink-700">{page.subtitle}</p>}
      {page.lastUpdated && <p className="mt-3 text-sm text-ink-500">Last updated: {page.lastUpdated}</p>}

      <div className="mt-10 rounded-3xl border border-ink-900/10 bg-white p-8 shadow-sm md:p-10">
        <ArticleBody node={page.contentNode} />
      </div>

      <div className="mt-8 text-center">
        <Link href="/" className="text-sm font-semibold text-teal-700 hover:underline">
          ← Back to homepage
        </Link>
      </div>
    </main>
  );
}
