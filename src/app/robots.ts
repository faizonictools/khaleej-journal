import type { MetadataRoute } from "next";
import { getSiteSettings } from "@/lib/cms";
import { getSiteUrl } from "@/lib/site-url";

export const dynamic = "force-dynamic";

export default async function robots(): Promise<MetadataRoute.Robots> {
  const settings = await getSiteSettings();
  const baseUrl = (settings.seo.canonicalSiteUrl || getSiteUrl()).replace(/\/+$/, "");
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/admin", "/api/admin", "/keystatic", "/api/keystatic"],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
