import Link from "next/link";
import { redirect } from "next/navigation";
import { AdminInquiryActions } from "@/components/admin-inquiry-actions";
import { getCurrentUser } from "@/lib/auth";
import { getAllPosts, getContactPage } from "@/lib/cms";
import { getInboxStats, getRecentInquiries, getRecentSubscribers } from "@/lib/data";
import { formatDate, formatNumber } from "@/lib/shared";
import { isGithubStorage } from "../../../../keystatic.config";

export const dynamic = "force-dynamic";

export const metadata = { title: "Inbox & Analytics" };

export default async function AdminPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/admin");
  if (user.role !== "admin") redirect("/");

  const [stats, posts, inquiries, subscribers, contactConfig] = await Promise.all([
    getInboxStats(),
    getAllPosts({ includeDrafts: true }),
    getRecentInquiries(30),
    getRecentSubscribers(50),
    getContactPage(),
  ]);

  const publishedCount = posts.filter((p) => p.status === "published").length;
  const sponsoredCount = posts.filter((p) => p.isSponsored).length;
  const topicLabels = new Map(contactConfig.inquiryTopics.map((t) => [t.value, t.label]));
  const githubRepo = process.env.NEXT_PUBLIC_KEYSTATIC_GITHUB_REPO?.trim();
  const defaultBranch = process.env.NEXT_PUBLIC_KEYSTATIC_DEFAULT_BRANCH?.trim() || "main";
  const cmsBase = isGithubStorage ? `/keystatic/branch/${encodeURIComponent(defaultBranch)}` : "/keystatic";

  const cards = [
    { label: "Articles (CMS)", value: `${publishedCount} / ${posts.length}`, hint: "published / total" },
    { label: "Total views", value: formatNumber(stats.views), hint: "live reader visits" },
    { label: "Newsletter", value: formatNumber(stats.subscribers), hint: "digest subscribers" },
    { label: "New inquiries", value: formatNumber(stats.newInquiries), hint: `${sponsoredCount} partner posts` },
  ];

  const topPosts = [...posts].sort((a, b) => b.views - a.views);

  return (
    <main className="mx-auto max-w-6xl px-6 py-14">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-teal-700">Editorial desk</p>
          <h1 className="mt-2 font-serif text-4xl font-bold text-ink-900">Inbox &amp; analytics</h1>
        </div>
        <div className="flex flex-wrap gap-2 text-xs font-semibold">
          <a
            href="/keystatic"
            className="rounded-full bg-teal-700 px-4 py-2 text-white shadow-sm hover:bg-teal-800"
          >
            Open Keystatic CMS →
          </a>
          <a
            href="#inquiries"
            className="rounded-full border border-ink-900/15 bg-white px-4 py-2 text-ink-700 hover:bg-sand-100"
          >
            Inquiries ({stats.newInquiries} new)
          </a>
          <a
            href="#newsletter"
            className="rounded-full border border-ink-900/15 bg-white px-4 py-2 text-ink-700 hover:bg-sand-100"
          >
            Newsletter ({stats.subscribers})
          </a>
        </div>
      </div>

      {/* Keystatic CMS launcher card */}
      <section className="mt-8 flex flex-col gap-6 rounded-3xl border border-gold-500/40 bg-gradient-to-br from-teal-800 to-teal-700 p-7 text-white shadow-md md:flex-row md:items-center md:justify-between md:p-9">
        <div className="max-w-2xl">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-gold-500 px-2.5 py-0.5 text-[11px] font-bold uppercase text-ink-900">
              Keystatic CMS
            </span>
            <span className="rounded-full border border-white/25 bg-white/10 px-2.5 py-0.5 text-[11px] font-medium text-teal-50">
              {isGithubStorage && githubRepo ? `GitHub mode · ${githubRepo}` : "Local mode · src/content/"}
            </span>
          </div>
          <h2 className="mt-3 font-serif text-2xl font-bold">Manage every part of your site in one place</h2>
          <p className="mt-2 text-sm leading-6 text-teal-50/90">
            Create &amp; edit articles (with rich text, images, callouts, SEO &amp; partner tags), categories, authors,
            custom pages, homepage sections, header/footer menus, brand colors, announcement bar, and promo banners.
            {isGithubStorage
              ? " Every save commits straight to your GitHub repository."
              : " Set NEXT_PUBLIC_KEYSTATIC_GITHUB_REPO to connect your GitHub repository."}
          </p>
        </div>
        <div className="flex shrink-0 flex-wrap gap-3">
          <a
            href="/keystatic"
            className="rounded-xl bg-gold-500 px-5 py-3 text-sm font-semibold text-ink-900 shadow hover:bg-gold-300"
          >
            Launch CMS →
          </a>
          <a
            href={`${cmsBase}/collection/posts`}
            className="rounded-xl border border-white/30 px-5 py-3 text-sm font-semibold text-white hover:bg-white/10"
          >
            Manage articles
          </a>
        </div>
      </section>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((c) => (
          <div key={c.label} className="rounded-2xl border border-ink-900/10 bg-white p-5 shadow-sm">
            <p className="text-xs uppercase tracking-wider text-ink-500">{c.label}</p>
            <p className="mt-2 font-serif text-3xl font-bold text-ink-900">{c.value}</p>
            <p className="mt-1 text-xs text-ink-500">{c.hint}</p>
          </div>
        ))}
      </div>

      {/* Article performance */}
      <section className="mt-10 rounded-3xl border border-ink-900/10 bg-white p-6 shadow-sm md:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-serif text-2xl font-bold text-ink-900">Article performance</h2>
            <p className="mt-1 text-sm text-ink-500">
              Live view counts from PostgreSQL paired with your Keystatic articles.
            </p>
          </div>
          <a
            href={`${cmsBase}/collection/posts/create`}
            className="rounded-xl bg-teal-700 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-800"
          >
            + New article in CMS
          </a>
        </div>
        <div className="mt-6 overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="text-xs uppercase tracking-wider text-ink-500">
              <tr>
                <th className="py-2 pr-4 font-semibold">Title</th>
                <th className="py-2 pr-4 font-semibold">Category</th>
                <th className="py-2 pr-4 font-semibold">Views</th>
                <th className="py-2 pr-4 font-semibold">Status</th>
                <th className="py-2 pr-4 font-semibold">Published</th>
                <th className="py-2 pr-4 text-right font-semibold">Edit</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink-900/10">
              {topPosts.map((p) => (
                <tr key={p.slug} className="align-middle">
                  <td className="py-3 pr-4">
                    <Link href={`/blog/${p.slug}`} className="font-medium text-ink-900 hover:text-teal-700">
                      {p.title}
                    </Link>
                    <div className="mt-1 flex flex-wrap gap-1.5">
                      {p.featured && (
                        <span className="rounded bg-gold-300/60 px-1.5 py-0.5 text-[10px] font-bold uppercase text-ink-900">
                          Featured
                        </span>
                      )}
                      {p.isSponsored && (
                        <span className="rounded bg-teal-800/10 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-teal-800">
                          {p.sponsorLabel}
                          {p.sponsorName ? ` · ${p.sponsorName}` : ""}
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="py-3 pr-4 text-ink-700">{p.categoryName}</td>
                  <td className="py-3 pr-4 font-medium text-ink-900">{formatNumber(p.views)}</td>
                  <td className="py-3 pr-4">
                    <span
                      className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                        p.status === "published"
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-slate-200 text-slate-700"
                      }`}
                    >
                      {p.status === "published" ? "Live" : "Draft"}
                    </span>
                  </td>
                  <td className="py-3 pr-4 text-ink-700">{formatDate(p.publishedAt)}</td>
                  <td className="py-3 pr-4 text-right">
                    <a
                      href={`${cmsBase}/collection/posts/item/${encodeURIComponent(p.slug)}`}
                      className="rounded-lg border border-ink-900/15 px-3 py-1.5 text-xs font-medium text-teal-700 hover:bg-sand-100"
                    >
                      Edit in CMS
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Inquiries */}
      <section id="inquiries" className="mt-10 scroll-mt-24 rounded-3xl border border-ink-900/10 bg-white p-6 shadow-sm md:p-8">
        <h2 className="font-serif text-2xl font-bold text-ink-900">Contact &amp; collaboration inquiries</h2>
        <p className="mt-1 text-sm text-ink-500">Messages submitted through the Contact page.</p>
        {inquiries.length === 0 ? (
          <p className="mt-4 text-sm text-ink-700">No inquiries yet.</p>
        ) : (
          <div className="mt-6 space-y-4">
            {inquiries.map((inq) => (
              <div
                key={inq.id}
                className={`rounded-2xl border p-5 ${
                  inq.status === "new" ? "border-gold-500/40 bg-sand-50" : "border-ink-900/10 bg-white"
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-ink-900">{inq.subject}</span>
                      {inq.status === "new" && (
                        <span className="rounded-full bg-gold-500 px-2 py-0.5 text-[10px] font-bold uppercase text-ink-900">
                          New
                        </span>
                      )}
                      <span className="rounded-full bg-sand-200 px-2.5 py-0.5 text-[11px] font-medium text-ink-700">
                        {topicLabels.get(inq.type) ?? inq.type}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-ink-500">
                      {inq.name} ·{" "}
                      <a href={`mailto:${inq.email}`} className="text-teal-700 hover:underline">
                        {inq.email}
                      </a>{" "}
                      · {formatDate(inq.createdAt)}
                    </p>
                  </div>
                  <AdminInquiryActions id={inq.id} status={inq.status} />
                </div>
                <p className="mt-3 whitespace-pre-line text-sm leading-6 text-ink-700">{inq.message}</p>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Newsletter */}
      <section id="newsletter" className="mt-10 scroll-mt-24 rounded-3xl border border-ink-900/10 bg-white p-6 shadow-sm md:p-8">
        <h2 className="font-serif text-2xl font-bold text-ink-900">Newsletter subscribers</h2>
        {subscribers.length === 0 ? (
          <p className="mt-4 text-sm text-ink-700">No subscribers yet.</p>
        ) : (
          <div className="mt-6 overflow-x-auto">
            <table className="w-full min-w-[480px] text-left text-sm">
              <thead className="text-xs uppercase tracking-wider text-ink-500">
                <tr>
                  <th className="py-2 pr-4 font-semibold">Email</th>
                  <th className="py-2 pr-4 font-semibold">Name</th>
                  <th className="py-2 pr-4 font-semibold">Joined</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink-900/10">
                {subscribers.map((s) => (
                  <tr key={s.id}>
                    <td className="py-3 pr-4 font-mono text-xs text-ink-900">{s.email}</td>
                    <td className="py-3 pr-4 text-ink-700">{s.name || "—"}</td>
                    <td className="py-3 pr-4 text-ink-500">{formatDate(s.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}
