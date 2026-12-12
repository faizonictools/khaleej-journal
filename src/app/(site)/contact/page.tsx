import type { Metadata } from "next";
import { ContactForm } from "@/components/contact-form";
import { getContactPage } from "@/lib/cms";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const page = await getContactPage();
  return { title: page.seoTitle, description: page.seoDescription };
}

export default async function ContactPage() {
  const page = await getContactPage();

  return (
    <main className="mx-auto grid max-w-5xl gap-12 px-6 py-16 md:grid-cols-5 md:items-start">
      <div className="md:col-span-2">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-teal-700">{page.eyebrow}</p>
        <h1 className="mt-3 font-serif text-4xl font-bold leading-tight text-ink-900">{page.heading}</h1>
        <p className="mt-4 leading-7 text-ink-700">{page.intro}</p>

        <div className="mt-8 space-y-4">
          {page.infoCards.map((card, idx) => (
            <div key={`${card.eyebrow}-${idx}`} className="rounded-2xl border border-ink-900/10 bg-white p-5 shadow-sm">
              <p className="text-xs font-semibold uppercase tracking-wider text-teal-700">{card.eyebrow}</p>
              <p className="mt-1 text-sm text-ink-700">{card.description}</p>
            </div>
          ))}
          <div className="rounded-2xl border border-ink-900/10 bg-sand-100 p-5 text-sm text-ink-700">
            <p className="font-semibold text-ink-900">{page.locationLabel}</p>
            <p className="mt-1">{page.locationText}</p>
            {page.contactEmail && (
              <p className="mt-2 font-mono text-xs text-teal-700">{page.contactEmail}</p>
            )}
          </div>
        </div>
      </div>

      <div className="rounded-3xl border border-ink-900/10 bg-white p-8 shadow-lg md:col-span-3 md:p-10">
        <ContactForm
          topics={page.inquiryTopics}
          submitLabel={page.submitLabel}
          successMessage={page.successMessage}
        />
      </div>
    </main>
  );
}
