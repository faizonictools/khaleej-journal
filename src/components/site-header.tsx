import Link from "next/link";
import { LogoutButton } from "@/components/logout-button";
import { SmartLink } from "@/components/smart-link";
import { getCurrentUser } from "@/lib/auth";
import { getNavigation, getSiteSettings } from "@/lib/cms";

const VISIBILITY_CLASS: Record<string, string> = {
  always: "inline-block",
  md: "hidden md:inline-block",
  lg: "hidden lg:inline-block",
};

export async function SiteHeader() {
  const [user, settings, nav] = await Promise.all([
    getCurrentUser(),
    getSiteSettings(),
    getNavigation(),
  ]);

  return (
    <header className="sticky top-0 z-40 border-b border-ink-900/10 bg-sand-50/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 py-4">
        <Link href="/" className="flex items-center gap-3">
          {settings.logoImage ? (
            <img
              src={settings.logoImage}
              alt={settings.siteName}
              className="h-10 w-10 rounded-xl object-cover"
            />
          ) : (
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-teal-800 font-serif text-lg font-bold text-gold-300">
              {settings.logoMonogram}
            </span>
          )}
          <span className="leading-tight">
            <span className="block font-serif text-xl font-bold text-ink-900">{settings.siteName}</span>
            {settings.tagline && (
              <span className="block text-[11px] uppercase tracking-[0.18em] text-ink-500">
                {settings.tagline}
              </span>
            )}
          </span>
        </Link>

        <nav className="flex flex-wrap items-center gap-1 text-sm font-medium text-ink-700">
          {nav.headerLinks.map((item, idx) => (
            <SmartLink
              key={`${item.href}-${idx}`}
              href={item.href}
              className={`${VISIBILITY_CLASS[item.visibility] ?? "inline-block"} rounded-lg px-3 py-2 hover:bg-sand-200`}
            >
              {item.label}
            </SmartLink>
          ))}

          {user?.role === "admin" ? (
            <>
              <a
                href="/keystatic"
                className="ml-1 rounded-full bg-gold-500 px-3.5 py-2 text-ink-900 shadow-sm hover:bg-gold-300"
              >
                CMS
              </a>
              <Link
                href="/admin"
                className="rounded-full bg-teal-700 px-3.5 py-2 text-white shadow-sm hover:bg-teal-800"
              >
                Inbox
              </Link>
              <LogoutButton />
            </>
          ) : (
            nav.headerCta.enabled &&
            nav.headerCta.label && (
              <SmartLink
                href={nav.headerCta.href}
                className="ml-1 rounded-full bg-teal-700 px-4 py-2 text-white shadow-sm hover:bg-teal-800"
              >
                {nav.headerCta.label}
              </SmartLink>
            )
          )}
        </nav>
      </div>
    </header>
  );
}
