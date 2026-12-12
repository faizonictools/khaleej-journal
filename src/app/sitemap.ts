import type { MetadataRoute } from "next";
import { getCustomPages, getPublishedPosts, getSiteSettings } from "@/lib/cms";
import { getSiteUrl } from "@/lib/site-url";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [settings, posts, pages] = await Promise.all([
    getSiteSettings(),
    getPublishedPosts(),
    getCustomPages(),
  ]);
  const baseUrl = (settings.seo.canonicalSiteUrl || getSiteUrl()).replace(/\/+$/, "");

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${baseUrl}/`, changeFrequency: "daily", priority: 1 },
    { url: `${baseUrl}/blog`, changeFrequency: "daily", priority: 0.9 },
    { url: `${baseUrl}/about`, changeFrequency: "monthly", priority: 0.6 },
    { url: `${baseUrl}/contact`, changeFrequency: "monthly", priority: 0.6 },
    { url: `${baseUrl}/privacy`, changeFrequency: "yearly", priority: 0.3 },
  ];

  const postRoutes: MetadataRoute.Sitemap = posts
    .filter((post) => !post.seo.noIndex)
    .map((post) => ({
      url: `${baseUrl}/blog/${post.slug}`,
      lastModified: new Date(post.publishedAt),
      changeFrequency: "weekly",
      priority: 0.8,
    }));

  const customPageRoutes: MetadataRoute.Sitemap = pages.map((page) => ({
    url: `${baseUrl}/pages/${page.slug}`,
    changeFrequency: "monthly",
    priority: 0.5,
  }));

  return [...staticRoutes, ...postRoutes, ...customPageRoutes];
}
