import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArticleBody } from "@/components/article-body";
import { getPrivacyPage } from "@/lib/cms";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPrivacyPage();
  return {
    title: page?.seoTitle || "Privacy & Editorial Policy",
    description: page?.seoDescription || "",
  };
}

export default async function PrivacyPage() {
  const page = await getPrivacyPage();
  if (!page) notFound();

  return (
    <main className="mx-auto max-w-3xl px-6 py-16">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-teal-700">{page.eyebrow}</p>
      <h1 className="mt-3 font-serif text-4xl font-bold text-ink-900">{page.heading}</h1>
      {page.lastUpdated && <p className="mt-3 text-sm text-ink-500">Last updated: {page.lastUpdated}</p>}

      <div className="mt-10 rounded-3xl border border-ink-900/10 bg-white p-8 shadow-sm md:p-10">
        <ArticleBody node={page.contentNode} />
      </div>
    </main>
  );
}
