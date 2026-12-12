import { createReader } from "@keystatic/core/reader";
import type { Node as MarkdocNode } from "@markdoc/markdoc";
import keystaticConfig from "../../keystatic.config";
import { getAllPostViews } from "@/lib/data";
import { DEFAULT_INQUIRY_TYPES, DEFAULT_OG_IMAGE, sanitizeHttpUrl } from "@/lib/shared";

/** Server-side Keystatic reader pointing at the repository root. */
export function getReader() {
  return createReader(process.cwd(), keystaticConfig);
}

export type CmsCategory = {
  slug: string;
  name: string;
  description: string;
  emoji: string;
  sortOrder: number;
  showInFooter: boolean;
  seoTitle: string;
  seoDescription: string;
};

export type CmsAuthor = {
  slug: string;
  name: string;
  role: string;
  bio: string;
  emoji: string;
  avatar: string | null;
  socialUrl: string | null;
  showOnAbout: boolean;
  sortOrder: number;
};

export type CmsPostSummary = {
  slug: string;
  title: string;
  excerpt: string;
  status: "published" | "draft";
  featured: boolean;
  publishedAt: string; // YYYY-MM-DD
  categorySlug: string;
  categoryName: string;
  authorSlug: string;
  authorName: string;
  authorRole: string;
  authorBio: string;
  authorEmoji: string;
  authorAvatar: string | null;
  authorSocialUrl: string | null;
  readMinutes: number;
  tags: string[];
  coverTheme: string;
  coverEmoji: string;
  coverImage: string | null;
  coverImageAlt: string;
  isSponsored: boolean;
  sponsorLabel: string;
  sponsorName: string | null;
  sponsorUrl: string | null;
  sponsorDisclosure: string | null;
  sponsorNofollow: boolean;
  seo: {
    metaTitle: string;
    metaDescription: string;
    ogImageUrl: string | null;
    canonicalUrl: string | null;
    noIndex: boolean;
  };
  views: number;
};

export type CmsPostFull = CmsPostSummary & {
  contentNode: MarkdocNode;
};

export type PromoBannerData = {
  enabled: boolean;
  badge: string;
  title: string;
  description: string;
  ctaLabel: string;
  ctaUrl: string | null;
  imageUrl: string | null;
  sponsored: boolean;
};

export async function getCategories(): Promise<CmsCategory[]> {
  const reader = getReader();
  const entries = await reader.collections.categories.all();
  return entries
    .map(({ slug, entry }) => ({
      slug,
      name: entry.name,
      description: entry.description,
      emoji: entry.emoji || "📂",
      sortOrder: entry.sortOrder ?? 10,
      showInFooter: entry.showInFooter ?? true,
      seoTitle: entry.seoTitle || "",
      seoDescription: entry.seoDescription || "",
    }))
    .sort((a, b) => a.sortOrder - b.sortOrder || a.name.localeCompare(b.name));
}

export async function getAuthors(): Promise<CmsAuthor[]> {
  const reader = getReader();
  const entries = await reader.collections.authors.all();
  return entries
    .map(({ slug, entry }) => ({
      slug,
      name: entry.name,
      role: entry.role || "Contributor",
      bio: entry.bio || "",
      emoji: entry.emoji || "✍️",
      avatar: entry.avatar ?? null,
      socialUrl: sanitizeHttpUrl(entry.socialUrl),
      showOnAbout: entry.showOnAbout ?? true,
      sortOrder: entry.sortOrder ?? 10,
    }))
    .sort((a, b) => a.sortOrder - b.sortOrder || a.name.localeCompare(b.name));
}

function hydratePost(
  slug: string,
  entry: Awaited<ReturnType<ReturnType<typeof getReader>["collections"]["posts"]["read"]>>,
  catMap: Map<string, CmsCategory>,
  authorMap: Map<string, CmsAuthor>,
  viewsMap: Record<string, number>,
): CmsPostSummary | null {
  if (!entry) return null;
  const cat = entry.category ? catMap.get(entry.category) : undefined;
  const author = entry.author ? authorMap.get(entry.author) : undefined;
  const sponsored = entry.sponsorship.discriminant === true;
  const sponsorVal = sponsored ? entry.sponsorship.value : null;

  return {
    slug,
    title: entry.title,
    excerpt: entry.excerpt,
    status: entry.status === "draft" ? "draft" : "published",
    featured: Boolean(entry.featured),
    publishedAt: entry.publishedAt || new Date().toISOString().slice(0, 10),
    categorySlug: entry.category || "general",
    categoryName: cat?.name ?? entry.category ?? "General",
    authorSlug: entry.author || "",
    authorName: author?.name ?? "Editorial Team",
    authorRole: author?.role ?? "Contributor",
    authorBio: author?.bio ?? "",
    authorEmoji: author?.emoji ?? "✍️",
    authorAvatar: author?.avatar ?? null,
    authorSocialUrl: author?.socialUrl ?? null,
    readMinutes: entry.readMinutes ?? 5,
    tags: [...(entry.tags ?? [])].filter(Boolean),
    coverTheme: entry.cover.theme || "teal",
    coverEmoji: entry.cover.emoji || "📰",
    coverImage: entry.cover.image
      ? entry.cover.image.startsWith("/") || entry.cover.image.startsWith("http")
        ? entry.cover.image
        : `/images/posts/${entry.cover.image}`
      : sanitizeHttpUrl(entry.cover.imageUrl),
    coverImageAlt: entry.cover.imageAlt || entry.title,
    isSponsored: sponsored,
    sponsorLabel: sponsorVal?.label?.trim() || "Partner Content",
    sponsorName: sponsorVal?.partnerName?.trim() || null,
    sponsorUrl: sanitizeHttpUrl(sponsorVal?.partnerUrl),
    sponsorDisclosure: sponsorVal?.disclosureNote?.trim() || null,
    sponsorNofollow: sponsorVal?.nofollowLinks ?? true,
    seo: {
      metaTitle: entry.seo.metaTitle || "",
      metaDescription: entry.seo.metaDescription || "",
      ogImageUrl: sanitizeHttpUrl(entry.seo.ogImageUrl),
      canonicalUrl: sanitizeHttpUrl(entry.seo.canonicalUrl),
      noIndex: Boolean(entry.seo.noIndex),
    },
    views: viewsMap[slug] ?? 0,
  };
}

export async function getAllPosts(opts: { includeDrafts?: boolean } = {}): Promise<CmsPostSummary[]> {
  const reader = getReader();
  const [rawPosts, categories, authors, viewsMap] = await Promise.all([
    reader.collections.posts.all(),
    getCategories(),
    getAuthors(),
    getAllPostViews(),
  ]);
  const catMap = new Map(categories.map((c) => [c.slug, c]));
  const authorMap = new Map(authors.map((a) => [a.slug, a]));

  const list = rawPosts
    .map(({ slug, entry }) => hydratePost(slug, entry, catMap, authorMap, viewsMap))
    .filter((p): p is CmsPostSummary => p !== null);

  const filtered = opts.includeDrafts ? list : list.filter((p) => p.status === "published");
  return filtered.sort((a, b) => b.publishedAt.localeCompare(a.publishedAt) || a.title.localeCompare(b.title));
}

export async function getPublishedPosts(opts: {
  category?: string;
  q?: string;
  tag?: string;
  sort?: "latest" | "popular";
  limit?: number;
} = {}): Promise<CmsPostSummary[]> {
  let list = await getAllPosts({ includeDrafts: false });

  if (opts.category) {
    list = list.filter((p) => p.categorySlug === opts.category);
  }
  if (opts.tag) {
    const needle = opts.tag.trim().toLowerCase();
    list = list.filter((p) => p.tags.some((t) => t.toLowerCase() === needle));
  }
  if (opts.q) {
    const needle = opts.q.trim().toLowerCase();
    list = list.filter(
      (p) =>
        p.title.toLowerCase().includes(needle) ||
        p.excerpt.toLowerCase().includes(needle) ||
        p.authorName.toLowerCase().includes(needle) ||
        p.categoryName.toLowerCase().includes(needle) ||
        p.tags.some((t) => t.toLowerCase().includes(needle)),
    );
  }
  if (opts.sort === "popular") {
    list = [...list].sort(
      (a, b) => b.views - a.views || b.publishedAt.localeCompare(a.publishedAt),
    );
  }
  return opts.limit ? list.slice(0, opts.limit) : list;
}

export async function getFeaturedPost(): Promise<CmsPostSummary | null> {
  const list = await getAllPosts({ includeDrafts: false });
  return list.find((p) => p.featured) ?? list[0] ?? null;
}

export async function getPostBySlug(slug: string): Promise<CmsPostFull | null> {
  const reader = getReader();
  const entry = await reader.collections.posts.read(slug);
  if (!entry || entry.status !== "published") return null;

  const [categories, authors, viewsMap, content] = await Promise.all([
    getCategories(),
    getAuthors(),
    getAllPostViews(),
    entry.content(),
  ]);
  const summary = hydratePost(
    slug,
    entry,
    new Map(categories.map((c) => [c.slug, c])),
    new Map(authors.map((a) => [a.slug, a])),
    viewsMap,
  );
  if (!summary) return null;
  return { ...summary, contentNode: content.node };
}

export async function getRelatedPosts(post: CmsPostSummary, limit = 3): Promise<CmsPostSummary[]> {
  const all = await getAllPosts({ includeDrafts: false });
  const sameCategory = all.filter((p) => p.slug !== post.slug && p.categorySlug === post.categorySlug);
  if (sameCategory.length >= limit) return sameCategory.slice(0, limit);
  const others = all.filter((p) => p.slug !== post.slug && p.categorySlug !== post.categorySlug);
  return [...sameCategory, ...others].slice(0, limit);
}

export async function getCategoryCounts(): Promise<Record<string, number>> {
  const list = await getAllPosts({ includeDrafts: false });
  const counts: Record<string, number> = {};
  for (const p of list) {
    counts[p.categorySlug] = (counts[p.categorySlug] ?? 0) + 1;
  }
  return counts;
}

export async function getCustomPages() {
  const reader = getReader();
  const all = await reader.collections.pages.all();
  return all
    .filter((p) => p.entry.published)
    .map(({ slug, entry }) => ({
      slug,
      title: entry.title,
      eyebrow: entry.eyebrow || "Information",
      subtitle: entry.subtitle || "",
      lastUpdated: entry.lastUpdated || "",
      seoTitle: entry.seoTitle || entry.title,
      seoDescription: entry.seoDescription || entry.subtitle || "",
    }));
}

export async function getCustomPageBySlug(slug: string) {
  const reader = getReader();
  const entry = await reader.collections.pages.read(slug);
  if (!entry || !entry.published) return null;
  const content = await entry.content();
  return {
    slug,
    title: entry.title,
    eyebrow: entry.eyebrow || "Information",
    subtitle: entry.subtitle || "",
    lastUpdated: entry.lastUpdated || "",
    seoTitle: entry.seoTitle || entry.title,
    seoDescription: entry.seoDescription || entry.subtitle || "",
    contentNode: content.node,
  };
}

// ---------- Singletons with safe defaults ----------

export async function getSiteSettings() {
  const data = await getReader().singletons.siteSettings.read();
  return {
    siteName: data?.siteName || "Khaleej Journal",
    logoMonogram: data?.logoMonogram || "KJ",
    logoImage: data?.logoImage ?? null,
    tagline: data?.tagline || "UAE guides & stories",
    seo: {
      defaultTitle: data?.seo.defaultTitle || "Khaleej Journal | Guides & Stories from the UAE",
      titleTemplate: data?.seo.titleTemplate || "%s | Khaleej Journal",
      defaultDescription:
        data?.seo.defaultDescription ||
        "Practical guides and everyday insights on UAE business, tax, property, visas, careers, lifestyle and travel across all seven emirates.",
      locale: data?.seo.locale || "en_AE",
      defaultOgImageUrl: sanitizeHttpUrl(data?.seo.defaultOgImageUrl) || DEFAULT_OG_IMAGE,
      defaultOgImageAlt: data?.seo.defaultOgImageAlt || "Dubai skyline at dusk — Khaleej Journal",
      canonicalSiteUrl: sanitizeHttpUrl(data?.seo.canonicalSiteUrl),
      twitterHandle: data?.seo.twitterHandle?.trim() || "",
      googleAnalyticsId: data?.seo.googleAnalyticsId?.trim() || "",
    },
    announcementBar: {
      enabled: Boolean(data?.announcementBar.enabled && data?.announcementBar.text?.trim()),
      text: data?.announcementBar.text || "",
      linkLabel: data?.announcementBar.linkLabel || "",
      linkHref: data?.announcementBar.linkHref || "",
      style: (data?.announcementBar.style ?? "gold") as "gold" | "teal" | "dark",
    },
    socialLinks: (data?.socialLinks ?? [])
      .map((s) => ({ label: s.label, url: sanitizeHttpUrl(s.url) }))
      .filter((s): s is { label: string; url: string } => Boolean(s.label && s.url)),
    theme: {
      primaryColor: data?.theme.primaryColor || "#0e6b69",
      primaryDarkColor: data?.theme.primaryDarkColor || "#0b4f4e",
      accentColor: data?.theme.accentColor || "#c9a24b",
      accentLightColor: data?.theme.accentLightColor || "#ecd9a5",
    },
  };
}

export async function getNavigation() {
  const data = await getReader().singletons.navigation.read();
  return {
    headerLinks: data?.headerLinks?.length
      ? [...data.headerLinks]
      : [
          { label: "Articles", href: "/blog", visibility: "always" as const },
          { label: "About", href: "/about", visibility: "always" as const },
          { label: "Contact", href: "/contact", visibility: "always" as const },
        ],
    headerCta: {
      enabled: data?.headerCta.enabled ?? true,
      label: data?.headerCta.label || "Newsletter",
      href: data?.headerCta.href || "/#newsletter",
    },
    footer: {
      description:
        data?.footer.description ||
        "An independent informational blog covering life, work, business and travel across the United Arab Emirates.",
      locationLine: data?.footer.locationLine || "Dubai · Abu Dhabi · Sharjah · Across all seven emirates",
      topicsHeading: data?.footer.topicsHeading || "Topics",
      exploreHeading: data?.footer.exploreHeading || "Explore",
      exploreLinks: data?.footer.exploreLinks?.length
        ? [...data.footer.exploreLinks]
        : [
            { label: "All articles", href: "/blog" },
            { label: "About us", href: "/about" },
            { label: "Contact", href: "/contact" },
            { label: "Privacy policy", href: "/privacy" },
          ],
      showShareBar: data?.footer.showShareBar ?? true,
      shareTitle: data?.footer.shareTitle || "Khaleej Journal — Guides & Stories from the UAE",
      shareLabel: data?.footer.shareLabel || "Share site",
      copyrightText: data?.footer.copyrightText || "Khaleej Journal. Made for readers in the UAE.",
      showEditorLinks: data?.footer.showEditorLinks ?? true,
      cmsLinkLabel: data?.footer.cmsLinkLabel || "CMS",
      inboxLinkLabel: data?.footer.inboxLinkLabel || "Inbox",
    },
  };
}

export async function getHomepage() {
  const data = await getReader().singletons.homepage.read();
  return {
    hero: {
      eyebrow: data?.hero.eyebrow || "Independent UAE journal",
      headline: data?.hero.headline || "The UAE, explained by the people who",
      headlineHighlight: data?.hero.headlineHighlight || "live and build here.",
      subtitle:
        data?.hero.subtitle ||
        "Clear, practical guides on corporate tax, Golden Visas, property, careers, culture and weekend travel across the Emirates.",
      backgroundImage:
        data?.hero.backgroundImage ||
        sanitizeHttpUrl(data?.hero.backgroundImageUrl) ||
        "https://images.pexels.com/photos/10518326/pexels-photo-10518326.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=900&w=1600",
      backgroundImageAlt: data?.hero.backgroundImageAlt || "Dubai skyline at dusk",
      primaryCtaLabel: data?.hero.primaryCtaLabel || "Explore articles",
      primaryCtaHref: data?.hero.primaryCtaHref || "/blog",
      secondaryCtaLabel: data?.hero.secondaryCtaLabel || "Browse topics",
      secondaryCtaHref: data?.hero.secondaryCtaHref || "#topics",
      popularBoxEnabled: data?.hero.popularBoxEnabled ?? true,
      popularBoxTitle: data?.hero.popularBoxTitle || "Popular right now",
      popularBoxCount: data?.hero.popularBoxCount ?? 3,
      useLiveStats: data?.hero.useLiveStats ?? true,
      stats: data?.hero.stats?.length
        ? [...data.hero.stats]
        : [
            { value: "16+", label: "Guides" },
            { value: "7", label: "Topics" },
            { value: "7", label: "Emirates" },
          ],
    },
    featuredSection: {
      enabled: data?.featuredSection.enabled ?? true,
      eyebrow: data?.featuredSection.eyebrow || "Featured",
      heading: data?.featuredSection.heading || "Editor's pick this week",
      defaultBadge: data?.featuredSection.defaultBadge || "Featured Guide",
    },
    latestSection: {
      enabled: data?.latestSection.enabled ?? true,
      eyebrow: data?.latestSection.eyebrow || "Latest",
      heading: data?.latestSection.heading || "Fresh from the journal",
      viewAllLabel: data?.latestSection.viewAllLabel || "All articles →",
      count: data?.latestSection.count ?? 6,
    },
    trendingSection: {
      enabled: data?.trendingSection.enabled ?? true,
      eyebrow: data?.trendingSection.eyebrow || "Trending",
      heading: data?.trendingSection.heading || "Most read guides",
      viewAllLabel: data?.trendingSection.viewAllLabel || "See all →",
      count: data?.trendingSection.count ?? 4,
    },
    topicsSection: {
      enabled: data?.topicsSection.enabled ?? true,
      eyebrow: data?.topicsSection.eyebrow || "Topics",
      heading: data?.topicsSection.heading || "Browse by what matters to you",
    },
    newsletterSection: {
      enabled: data?.newsletterSection.enabled ?? true,
      eyebrow: data?.newsletterSection.eyebrow || "Weekly digest",
      heading: data?.newsletterSection.heading || "Stay informed across the Emirates",
      description:
        data?.newsletterSection.description ||
        "One short email every Sunday with our newest UAE guides, practical explainers and weekend ideas.",
      placeholder: data?.newsletterSection.placeholder || "Enter your email address",
      buttonLabel: data?.newsletterSection.buttonLabel || "Join the digest",
    },
  };
}

export async function getBlogPageSettings() {
  const data = await getReader().singletons.blogPage.read();
  return {
    eyebrow: data?.eyebrow || "Articles",
    heading: data?.heading || "The Khaleej Journal library",
    subtitle:
      data?.subtitle ||
      "In-depth guides, practical checklists and local stories covering life, work and business across the UAE.",
    searchPlaceholder: data?.searchPlaceholder || "Search articles, e.g. visa, VAT, Dubai",
    searchButtonLabel: data?.searchButtonLabel || "Search",
    emptyTitle: data?.emptyTitle || "No articles found",
    emptyDescription: data?.emptyDescription || "Try a different keyword or browse all topics.",
    clearFiltersLabel: data?.clearFiltersLabel || "Clear filters",
    articleSettings: {
      showShareBar: data?.articleSettings.showShareBar ?? true,
      shareLabel: data?.articleSettings.shareLabel || "Share",
      showAuthorBio: data?.articleSettings.showAuthorBio ?? true,
      showTags: data?.articleSettings.showTags ?? true,
      relatedHeading: data?.articleSettings.relatedHeading || "Keep reading",
      backToAllLabel: data?.articleSettings.backToAllLabel || "← Back to all articles",
    },
    inlineNewsletter: {
      enabled: data?.inlineNewsletter.enabled ?? true,
      eyebrow: data?.inlineNewsletter.eyebrow || "Weekly digest",
      heading: data?.inlineNewsletter.heading || "Enjoyed this guide?",
      description:
        data?.inlineNewsletter.description ||
        "Get our newest UAE articles, checklists and local tips delivered once a week.",
      placeholder: data?.inlineNewsletter.placeholder || "Enter your email address",
      buttonLabel: data?.inlineNewsletter.buttonLabel || "Join the digest",
    },
    seoTitle: data?.seoTitle || "Articles",
    seoDescription:
      data?.seoDescription ||
      "Practical guides and stories on UAE business, tax, property, visas, careers, lifestyle and travel.",
  };
}

export async function getAboutPage() {
  const data = await getReader().singletons.aboutPage.read();
  return {
    eyebrow: data?.eyebrow || "About us",
    heading: data?.heading || "Practical, plain-English writing about life in the UAE.",
    intro:
      data?.intro ||
      "Khaleej Journal is an independent informational blog built for residents, newcomers, founders and curious travellers across all seven emirates.",
    pillars: data?.pillars?.length ? [...data.pillars] : [],
    topicsEyebrow: data?.topicsEyebrow || "What we cover",
    topicsHeading: data?.topicsHeading || "Our core beats",
    contributorsEyebrow: data?.contributorsEyebrow || "Contributors",
    contributorsHeading: data?.contributorsHeading || "Meet the writers",
    cta: {
      heading: data?.cta.heading || "Have a story idea or feedback?",
      description:
        data?.cta.description ||
        "We welcome reader questions, corrections, contributor pitches and general collaboration inquiries.",
      buttonLabel: data?.cta.buttonLabel || "Get in touch →",
      buttonHref: data?.cta.buttonHref || "/contact",
      showNewsletter: data?.cta.showNewsletter ?? true,
      newsletterLabel: data?.cta.newsletterLabel || "Weekly digest",
    },
    seoTitle: data?.seoTitle || "About",
    seoDescription:
      data?.seoDescription ||
      "About Khaleej Journal — an independent informational blog covering life, business and travel in the UAE.",
  };
}

export async function getContactPage() {
  const data = await getReader().singletons.contactPage.read();
  return {
    eyebrow: data?.eyebrow || "Contact",
    heading: data?.heading || "Get in touch with our desk",
    intro:
      data?.intro ||
      "Questions about an article, a correction, a topic you would like us to cover, or an editorial collaboration? Send us a note.",
    infoCards: data?.infoCards?.length ? [...data.infoCards] : [],
    locationLabel: data?.locationLabel || "Location",
    locationText: data?.locationText || "Dubai & Abu Dhabi, United Arab Emirates",
    contactEmail: data?.contactEmail || "hello@khaleejjournal.ae",
    inquiryTopics: data?.inquiryTopics?.length ? [...data.inquiryTopics] : DEFAULT_INQUIRY_TYPES,
    submitLabel: data?.submitLabel || "Send message",
    successMessage:
      data?.successMessage || "Thank you for reaching out. Our editorial team has received your message.",
    seoTitle: data?.seoTitle || "Contact",
    seoDescription:
      data?.seoDescription ||
      "Reach the Khaleej Journal editorial team with questions, feedback, story tips or collaboration inquiries.",
  };
}

export async function getPrivacyPage() {
  const data = await getReader().singletons.privacyPage.read();
  if (!data) return null;
  const content = await data.content();
  return {
    eyebrow: data.eyebrow || "Policies",
    heading: data.heading || "Privacy & editorial policy",
    lastUpdated: data.lastUpdated || "",
    seoTitle: data.seoTitle || "Privacy & Editorial Policy",
    seoDescription: data.seoDescription || "",
    contentNode: content.node,
  };
}

function mapBanner(
  raw:
    | {
        enabled: boolean;
        badge: string;
        title: string;
        description: string;
        ctaLabel: string;
        ctaUrl: string | null;
        imageUrl: string | null;
        sponsored: boolean;
      }
    | undefined,
): PromoBannerData {
  return {
    enabled: Boolean(raw?.enabled && raw?.title?.trim()),
    badge: raw?.badge?.trim() || "",
    title: raw?.title?.trim() || "",
    description: raw?.description?.trim() || "",
    ctaLabel: raw?.ctaLabel?.trim() || "Learn more",
    ctaUrl: sanitizeHttpUrl(raw?.ctaUrl),
    imageUrl: sanitizeHttpUrl(raw?.imageUrl),
    sponsored: raw?.sponsored ?? true,
  };
}

export async function getPromoSlots() {
  const data = await getReader().singletons.promoSlots.read();
  return {
    homepageBanner: mapBanner(data?.homepageBanner),
    blogIndexBanner: mapBanner(data?.blogIndexBanner),
    articleTopBanner: mapBanner(data?.articleTopBanner),
    articleBottomBanner: mapBanner(data?.articleBottomBanner),
  };
}
