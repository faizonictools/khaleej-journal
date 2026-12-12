import Link from "next/link";
import { ShareBar } from "@/components/share-bar";
import { SmartLink } from "@/components/smart-link";
import { getCategories, getNavigation, getSiteSettings } from "@/lib/cms";

export async function SiteFooter() {
  const [settings, nav, categories] = await Promise.all([
    getSiteSettings(),
    getNavigation(),
    getCategories(),
  ]);
  const footerCategories = categories.filter((c) => c.showInFooter);

  return (
    <footer className="mt-20 bg-teal-800 text-teal-50">
      <div className="mx-auto grid max-w-6xl gap-10 px-6 py-14 md:grid-cols-4">
        <div className="md:col-span-2">
          <p className="font-serif text-2xl font-bold text-gold-300">{settings.siteName}</p>
          <p className="mt-3 max-w-md text-sm leading-6 text-teal-100/90">{nav.footer.description}</p>
          {nav.footer.locationLine && (
            <p className="mt-4 text-xs text-teal-200/80">{nav.footer.locationLine}</p>
          )}
          {settings.socialLinks.length > 0 && (
            <div className="mt-5 flex flex-wrap gap-3 text-xs font-medium">
              {settings.socialLinks.map((s) => (
                <a
                  key={s.url}
                  href={s.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-full border border-white/20 px-3 py-1 text-teal-50 hover:border-gold-300 hover:text-gold-300"
                >
                  {s.label}
                </a>
              ))}
            </div>
          )}
          {nav.footer.showShareBar && (
            <div className="mt-6">
              <ShareBar
                title={nav.footer.shareTitle}
                path="/"
                variant="dark"
                label={nav.footer.shareLabel}
              />
            </div>
          )}
        </div>
        <div>
          <p className="text-sm font-semibold uppercase tracking-wider text-gold-300">
            {nav.footer.topicsHeading}
          </p>
          <ul className="mt-3 space-y-2 text-sm">
            {footerCategories.map((c) => (
              <li key={c.slug}>
                <Link href={`/blog?category=${c.slug}`} className="hover:text-gold-300">
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="text-sm font-semibold uppercase tracking-wider text-gold-300">
            {nav.footer.exploreHeading}
          </p>
          <ul className="mt-3 space-y-2 text-sm">
            {nav.footer.exploreLinks.map((item, idx) => (
              <li key={`${item.href}-${idx}`}>
                <SmartLink href={item.href} className="hover:text-gold-300">
                  {item.label}
                </SmartLink>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-6 py-5 text-xs text-teal-200/70">
          <p>
            © {new Date().getFullYear()} {nav.footer.copyrightText}
          </p>
          {nav.footer.showEditorLinks && (
            <div className="flex items-center gap-4">
              <a href="/keystatic" className="hover:text-gold-300">
                {nav.footer.cmsLinkLabel}
              </a>
              <Link href="/admin" className="hover:text-gold-300">
                {nav.footer.inboxLinkLabel}
              </Link>
            </div>
          )}
        </div>
      </div>
    </footer>
  );
}
