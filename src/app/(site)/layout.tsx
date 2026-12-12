import type { Metadata } from "next";
import Script from "next/script";
import type { CSSProperties, ReactNode } from "react";
import "../globals.css";
import { AnnouncementBar } from "@/components/announcement-bar";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { getSiteSettings } from "@/lib/cms";
import { sanitizeHexColor } from "@/lib/shared";
import { detectPublicSiteUrl } from "@/lib/site-url";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  const publicUrl = settings.seo.canonicalSiteUrl || detectPublicSiteUrl();
  return {
    ...(publicUrl ? { metadataBase: new URL(publicUrl) } : {}),
    title: {
      default: settings.seo.defaultTitle,
      template: settings.seo.titleTemplate,
    },
    description: settings.seo.defaultDescription,
    openGraph: {
      title: settings.seo.defaultTitle,
      description: settings.seo.defaultDescription,
      siteName: settings.siteName,
      type: "website",
      locale: settings.seo.locale,
      ...(publicUrl ? { url: publicUrl } : {}),
      images: [
        {
          url: settings.seo.defaultOgImageUrl,
          width: 1200,
          height: 630,
          alt: settings.seo.defaultOgImageAlt,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: settings.seo.defaultTitle,
      description: settings.seo.defaultDescription,
      images: [settings.seo.defaultOgImageUrl],
      ...(settings.seo.twitterHandle ? { site: settings.seo.twitterHandle } : {}),
    },
  };
}

export default async function SiteLayout({ children }: { children: ReactNode }) {
  const settings = await getSiteSettings();
  const gaId = /^G-[A-Z0-9]+$/i.test(settings.seo.googleAnalyticsId)
    ? settings.seo.googleAnalyticsId
    : null;

  const themeVars = {
    "--color-teal-700": sanitizeHexColor(settings.theme.primaryColor, "#0e6b69"),
    "--color-teal-800": sanitizeHexColor(settings.theme.primaryDarkColor, "#0b4f4e"),
    "--color-gold-500": sanitizeHexColor(settings.theme.accentColor, "#c9a24b"),
    "--color-gold-300": sanitizeHexColor(settings.theme.accentLightColor, "#ecd9a5"),
  } as CSSProperties;

  return (
    <div style={themeVars} className="flex min-h-screen flex-col bg-sand-50 text-ink-900 antialiased">
      {gaId && (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`} strategy="afterInteractive" />
          <Script id="ga-init" strategy="afterInteractive">
            {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${gaId}');`}
          </Script>
        </>
      )}
      <AnnouncementBar {...settings.announcementBar} />
      <SiteHeader />
      <div className="flex-1">{children}</div>
      <SiteFooter />
    </div>
  );
}
