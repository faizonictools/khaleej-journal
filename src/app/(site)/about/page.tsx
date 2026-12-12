import type { Metadata } from "next";
import Link from "next/link";
import { NewsletterForm } from "@/components/newsletter-form";
import { SmartLink } from "@/components/smart-link";
import { getAboutPage, getAuthors, getCategories } from "@/lib/cms";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const page = await getAboutPage();
  return { title: page.seoTitle, description: page.seoDescription };
}

export default async function AboutPage() {
  const [page, categories, authors] = await Promise.all([
    getAboutPage(),
    getCategories(),
    getAuthors(),
  ]);
  const visibleAuthors = authors.filter((a) => a.showOnAbout);

  return (
    <main className="mx-auto max-w-5xl px-6 py-16">
      <header className="max-w-3xl">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-teal-700">{page.eyebrow}</p>
        <h1 className="mt-3 font-serif text-4xl font-bold leading-tight text-ink-900 md:text-5xl">
          {page.heading}
        </h1>
        <p className="mt-5 text-lg leading-8 text-ink-700">{page.intro}</p>
      </header>

      {page.pillars.length > 0 && (
        <section className="mt-14 grid gap-6 md:grid-cols-3">
          {page.pillars.map((pillar, idx) => (
            <div key={`${pillar.title}-${idx}`} className="rounded-3xl border border-ink-900/10 bg-white p-6 shadow-sm">
              <p className="text-2xl">{pillar.emoji}</p>
              <h2 className="mt-3 font-serif text-xl font-bold text-ink-900">{pillar.title}</h2>
              <p className="mt-2 text-sm leading-6 text-ink-700">{pillar.description}</p>
            </div>
          ))}
        </section>
      )}

      <section className="mt-16">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-teal-700">{page.topicsEyebrow}</p>
        <h2 className="mt-2 font-serif text-3xl font-bold text-ink-900">{page.topicsHeading}</h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((c) => (
            <Link
              key={c.slug}
              href={`/blog?category=${c.slug}`}
              className="rounded-2xl border border-ink-900/10 bg-white p-5 transition hover:border-teal-600"
            >
              <p className="font-semibold text-ink-900">{c.name}</p>
              <p className="mt-1.5 text-sm leading-6 text-ink-500">{c.description}</p>
            </Link>
          ))}
        </div>
      </section>

      {visibleAuthors.length > 0 && (
        <section className="mt-16">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-teal-700">
            {page.contributorsEyebrow}
          </p>
          <h2 className="mt-2 font-serif text-3xl font-bold text-ink-900">{page.contributorsHeading}</h2>
          <div className="mt-6 grid gap-6 sm:grid-cols-2">
            {visibleAuthors.map((person) => (
              <div
                key={person.slug}
                className="flex gap-4 rounded-2xl border border-ink-900/10 bg-white p-6 shadow-sm"
              >
                {person.avatar ? (
                  <img
                    src={person.avatar}
                    alt={person.name}
                    className="h-14 w-14 shrink-0 rounded-full object-cover"
                  />
                ) : (
                  <span className="grid h-14 w-14 shrink-0 place-items-center rounded-full bg-sand-200 text-2xl">
                    {person.emoji}
                  </span>
                )}
                <div>
                  <h3 className="font-serif text-lg font-bold text-ink-900">
                    {person.socialUrl ? (
                      <a
                        href={person.socialUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="hover:text-teal-700 hover:underline"
                      >
                        {person.name}
                      </a>
                    ) : (
                      person.name
                    )}
                  </h3>
                  <p className="text-xs font-semibold text-teal-700">{person.role}</p>
                  {person.bio && <p className="mt-2 text-sm leading-6 text-ink-700">{person.bio}</p>}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="mt-16 rounded-3xl border border-ink-900/10 bg-sand-100 p-8 md:p-10">
        <div className={`grid gap-8 ${page.cta.showNewsletter ? "md:grid-cols-2 md:items-center" : ""}`}>
          <div>
            <h2 className="font-serif text-2xl font-bold text-ink-900">{page.cta.heading}</h2>
            <p className="mt-2 text-sm leading-6 text-ink-700">{page.cta.description}</p>
            <SmartLink
              href={page.cta.buttonHref}
              className="mt-5 inline-block rounded-xl bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-800"
            >
              {page.cta.buttonLabel}
            </SmartLink>
          </div>
          {page.cta.showNewsletter && (
            <div>
              <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-teal-700">
                {page.cta.newsletterLabel}
              </p>
              <NewsletterForm variant="light" />
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
