import { collection, config, fields, singleton } from "@keystatic/core";
import { block } from "@keystatic/core/content-components";

/**
 * Storage automatically switches between:
 * - `local` mode (default): reads/writes directly to `src/content/**` and `public/images/**`.
 * - `github` mode: enabled when `NEXT_PUBLIC_KEYSTATIC_GITHUB_REPO` is set to `owner/repo`.
 *   Commits every edit directly to your GitHub repository via a GitHub App.
 *
 * NOTE: Because `keystatic.config.ts` runs in both the server and browser bundles,
 * every env var used here MUST be prefixed with `NEXT_PUBLIC_`.
 */
const rawGithubRepo = process.env.NEXT_PUBLIC_KEYSTATIC_GITHUB_REPO?.trim() ?? "";
const repoParts = rawGithubRepo.split("/").map((s) => s.trim()).filter(Boolean);
export const isGithubStorage = repoParts.length === 2;

const branchPrefix = process.env.NEXT_PUBLIC_KEYSTATIC_BRANCH_PREFIX?.trim();

const storage = isGithubStorage
  ? {
      kind: "github" as const,
      repo: { owner: repoParts[0], name: repoParts[1] },
      ...(branchPrefix ? { branchPrefix } : {}),
    }
  : { kind: "local" as const };

/** Reusable rich-text custom blocks available inside the Markdoc editor. */
const richTextComponents = {
  callout: block({
    label: "Callout box",
    description: "Highlight a tip, note, or important warning inside an article.",
    schema: {
      tone: fields.select({
        label: "Style",
        options: [
          { label: "Tip (Teal)", value: "tip" },
          { label: "Note (Gold)", value: "note" },
          { label: "Warning (Amber)", value: "warning" },
        ],
        defaultValue: "tip",
      }),
      title: fields.text({ label: "Title (optional)" }),
      body: fields.text({
        label: "Message",
        multiline: true,
        validation: { isRequired: true },
      }),
    },
  }),
  ctaBox: block({
    label: "CTA / Partner box",
    description: "Embed a highlighted call-to-action card with a button inside an article.",
    schema: {
      eyebrow: fields.text({ label: "Small label (optional)", defaultValue: "Recommended" }),
      title: fields.text({ label: "Heading", validation: { isRequired: true } }),
      description: fields.text({ label: "Description", multiline: true }),
      buttonLabel: fields.text({ label: "Button text", defaultValue: "Learn more" }),
      buttonUrl: fields.url({ label: "Button URL", validation: { isRequired: true } }),
      sponsored: fields.checkbox({
        label: "Add rel=\"sponsored nofollow\" to this link",
        defaultValue: false,
      }),
    },
  }),
};

/** Reusable promo/partner banner schema (for future monetization once traffic grows). */
function promoBannerFields(label: string) {
  return fields.object(
    {
      enabled: fields.checkbox({ label: "Show this banner", defaultValue: false }),
      badge: fields.text({ label: "Badge label (optional)", defaultValue: "Featured Partner" }),
      title: fields.text({ label: "Headline" }),
      description: fields.text({ label: "Short description", multiline: true }),
      ctaLabel: fields.text({ label: "Button text", defaultValue: "Learn more" }),
      ctaUrl: fields.url({ label: "Button URL" }),
      imageUrl: fields.url({ label: "Thumbnail / logo image URL (optional)" }),
      sponsored: fields.checkbox({
        label: "Mark link as sponsored (rel=\"sponsored nofollow\")",
        defaultValue: true,
      }),
    },
    { label },
  );
}

export default config({
  storage,
  ui: {
    brand: {
      name: "Khaleej Journal CMS",
    },
    navigation: {
      Content: ["posts", "categories", "authors", "pages"],
      Pages: ["homepage", "blogPage", "aboutPage", "contactPage", "privacyPage"],
      "Site Settings": ["siteSettings", "navigation", "promoSlots"],
    },
  },

  collections: {
    posts: collection({
      label: "Articles",
      slugField: "title",
      path: "src/content/posts/*",
      format: { contentField: "content" },
      entryLayout: "content",
      columns: ["title", "category", "status", "publishedAt"],
      schema: {
        title: fields.slug({
          name: { label: "Title", validation: { isRequired: true } },
          slug: {
            label: "URL slug",
            description: "Appears in the URL as /blog/<slug>. Keep lowercase with hyphens.",
          },
        }),
        excerpt: fields.text({
          label: "Excerpt / summary",
          description: "Shown on article cards, homepage, and search previews.",
          multiline: true,
          validation: { isRequired: true },
        }),
        status: fields.select({
          label: "Status",
          options: [
            { label: "Published (live)", value: "published" },
            { label: "Draft (hidden)", value: "draft" },
          ],
          defaultValue: "published",
        }),
        featured: fields.checkbox({
          label: "Feature on homepage",
          description: "Highlights this article as the Editor's Pick card on the homepage.",
          defaultValue: false,
        }),
        publishedAt: fields.date({
          label: "Publish date",
          defaultValue: { kind: "today" },
          validation: { isRequired: true },
        }),
        category: fields.relationship({
          label: "Category",
          collection: "categories",
          validation: { isRequired: true },
        }),
        author: fields.relationship({
          label: "Author",
          collection: "authors",
          validation: { isRequired: true },
        }),
        readMinutes: fields.integer({
          label: "Read time (minutes)",
          defaultValue: 5,
          validation: { isRequired: true, min: 1, max: 60 },
        }),
        tags: fields.array(fields.text({ label: "Tag" }), {
          label: "Tags",
          description: "Optional keywords shown at the end of the article and used for search.",
          itemLabel: (props) => props.value || "Tag",
        }),
        cover: fields.object(
          {
            theme: fields.select({
              label: "Fallback gradient theme",
              options: [
                { label: "Teal", value: "teal" },
                { label: "Gold", value: "gold" },
                { label: "Sunset", value: "sunset" },
                { label: "Night", value: "night" },
                { label: "Desert", value: "desert" },
                { label: "Sea", value: "sea" },
              ],
              defaultValue: "teal",
            }),
            emoji: fields.text({
              label: "Fallback emoji",
              defaultValue: "📰",
            }),
            image: fields.image({
              label: "Upload cover image (optional)",
              description: "Saved inside public/images/posts/ and committed to GitHub.",
              directory: "public/images/posts",
              publicPath: "/images/posts/",
            }),
            imageUrl: fields.url({
              label: "Or external cover image URL (optional)",
              description: "Used if no uploaded image is set (e.g. a Pexels/Unsplash URL).",
            }),
            imageAlt: fields.text({
              label: "Cover image alt text",
            }),
          },
          { label: "Cover media" },
        ),
        sponsorship: fields.conditional(
          fields.checkbox({
            label: "Partner / guest / sponsored article",
            description: "Leave unchecked for regular editorial articles. Enable later for brand collaborations.",
            defaultValue: false,
          }),
          {
            false: fields.empty(),
            true: fields.object({
              label: fields.text({
                label: "Badge label",
                defaultValue: "Partner Content",
                description: "e.g. Partner Content, Guest Post, or Sponsored",
              }),
              partnerName: fields.text({
                label: "Partner / brand name",
              }),
              partnerUrl: fields.url({
                label: "Partner website URL",
              }),
              disclosureNote: fields.text({
                label: "Custom disclosure note (optional)",
                description: "Leave blank to use the default 'Published in collaboration with ...' line.",
                multiline: true,
              }),
              nofollowLinks: fields.checkbox({
                label: "Add rel=\"sponsored nofollow\" to external links in this article",
                defaultValue: true,
              }),
            }),
          },
        ),
        seo: fields.object(
          {
            metaTitle: fields.text({
              label: "SEO title override (optional)",
              description: "Leave blank to use the article title.",
            }),
            metaDescription: fields.text({
              label: "SEO description override (optional)",
              description: "Leave blank to use the excerpt.",
              multiline: true,
            }),
            ogImageUrl: fields.url({
              label: "Social share image URL override (optional)",
            }),
            canonicalUrl: fields.url({
              label: "Canonical URL (optional)",
              description: "Useful if syndicating or republishing an article from another site.",
            }),
            noIndex: fields.checkbox({
              label: "Hide from search engines (noindex)",
              defaultValue: false,
            }),
          },
          { label: "SEO & social sharing" },
        ),
        content: fields.markdoc({
          label: "Article body",
          extension: "mdoc",
          options: {
            heading: [2, 3, 4],
            bold: true,
            italic: true,
            strikethrough: true,
            code: true,
            blockquote: true,
            orderedList: true,
            unorderedList: true,
            table: true,
            link: true,
            divider: true,
            codeBlock: true,
            image: {
              directory: "public/images/posts/content",
              publicPath: "/images/posts/content/",
            },
          },
          components: richTextComponents,
        }),
      },
    }),

    categories: collection({
      label: "Categories",
      slugField: "name",
      path: "src/content/categories/*",
      format: { data: "json" },
      columns: ["name", "sortOrder"],
      schema: {
        name: fields.slug({
          name: { label: "Category name", validation: { isRequired: true } },
          slug: { label: "URL slug", description: "Used in /blog?category=<slug>." },
        }),
        description: fields.text({
          label: "Short description",
          multiline: true,
          validation: { isRequired: true },
        }),
        emoji: fields.text({ label: "Icon emoji (optional)", defaultValue: "📂" }),
        sortOrder: fields.integer({ label: "Sort order", defaultValue: 10 }),
        showInFooter: fields.checkbox({ label: "Show in footer topics list", defaultValue: true }),
        seoTitle: fields.text({ label: "SEO title (optional)" }),
        seoDescription: fields.text({ label: "SEO description (optional)", multiline: true }),
      },
    }),

    authors: collection({
      label: "Authors",
      slugField: "name",
      path: "src/content/authors/*",
      format: { data: "json" },
      columns: ["name", "role", "sortOrder"],
      schema: {
        name: fields.slug({
          name: { label: "Full name", validation: { isRequired: true } },
          slug: { label: "Slug" },
        }),
        role: fields.text({ label: "Role / beat", defaultValue: "Contributor" }),
        bio: fields.text({ label: "Short bio", multiline: true }),
        emoji: fields.text({ label: "Fallback avatar emoji", defaultValue: "✍️" }),
        avatar: fields.image({
          label: "Avatar photo (optional)",
          directory: "public/images/authors",
          publicPath: "/images/authors/",
        }),
        socialUrl: fields.url({ label: "Profile / LinkedIn / website URL (optional)" }),
        showOnAbout: fields.checkbox({ label: "Show on About page", defaultValue: true }),
        sortOrder: fields.integer({ label: "Sort order", defaultValue: 10 }),
      },
    }),

    pages: collection({
      label: "Custom Pages",
      slugField: "title",
      path: "src/content/pages/*",
      format: { contentField: "content" },
      entryLayout: "content",
      columns: ["title", "published"],
      schema: {
        title: fields.slug({
          name: { label: "Page title", validation: { isRequired: true } },
          slug: {
            label: "URL slug",
            description: "Published at /pages/<slug> (e.g. terms, disclaimer, write-for-us).",
          },
        }),
        eyebrow: fields.text({ label: "Small top label", defaultValue: "Information" }),
        subtitle: fields.text({ label: "Subtitle (optional)", multiline: true }),
        lastUpdated: fields.text({ label: "Last updated label (optional)", defaultValue: "2026" }),
        published: fields.checkbox({ label: "Published", defaultValue: true }),
        seoTitle: fields.text({ label: "SEO title override (optional)" }),
        seoDescription: fields.text({ label: "SEO description override (optional)", multiline: true }),
        content: fields.markdoc({
          label: "Page content",
          extension: "mdoc",
          options: {
            heading: [2, 3, 4],
            bold: true,
            italic: true,
            blockquote: true,
            orderedList: true,
            unorderedList: true,
            table: true,
            link: true,
            divider: true,
            image: {
              directory: "public/images/pages",
              publicPath: "/images/pages/",
            },
          },
          components: richTextComponents,
        }),
      },
    }),
  },

  singletons: {
    siteSettings: singleton({
      label: "Brand, SEO & Theme",
      path: "src/content/singletons/site-settings",
      format: { data: "json" },
      schema: {
        siteName: fields.text({ label: "Site name", defaultValue: "Khaleej Journal", validation: { isRequired: true } }),
        logoMonogram: fields.text({ label: "Logo monogram (2–3 letters)", defaultValue: "KJ" }),
        logoImage: fields.image({
          label: "Custom logo image (optional)",
          description: "Replaces the monogram badge in the header when uploaded.",
          directory: "public/images/site",
          publicPath: "/images/site/",
        }),
        tagline: fields.text({ label: "Header tagline", defaultValue: "UAE guides & stories" }),
        seo: fields.object(
          {
            defaultTitle: fields.text({
              label: "Default page title",
              defaultValue: "Khaleej Journal | Guides & Stories from the UAE",
            }),
            titleTemplate: fields.text({
              label: "Title template (%s = page title)",
              defaultValue: "%s | Khaleej Journal",
            }),
            defaultDescription: fields.text({
              label: "Default meta description",
              multiline: true,
              defaultValue:
                "Practical guides and everyday insights on UAE business, tax, property, visas, careers, lifestyle and travel across all seven emirates.",
            }),
            locale: fields.text({ label: "Open Graph locale", defaultValue: "en_AE" }),
            defaultOgImageUrl: fields.url({
              label: "Default social share image URL (1200×630)",
            }),
            defaultOgImageAlt: fields.text({
              label: "Default social share image alt text",
              defaultValue: "Dubai skyline at dusk — Khaleej Journal",
            }),
            canonicalSiteUrl: fields.url({
              label: "Canonical site URL (optional)",
              description: "e.g. https://khaleejjournal.ae (auto-detected on Vercel/Railway if blank).",
            }),
            twitterHandle: fields.text({
              label: "X / Twitter handle (optional, e.g. @khaleejjournal)",
            }),
            googleAnalyticsId: fields.text({
              label: "Google Analytics Measurement ID (optional, e.g. G-XXXXXXXXXX)",
            }),
          },
          { label: "SEO & analytics" },
        ),
        announcementBar: fields.object(
          {
            enabled: fields.checkbox({ label: "Show top announcement bar", defaultValue: false }),
            text: fields.text({ label: "Announcement text" }),
            linkLabel: fields.text({ label: "Link label (optional)" }),
            linkHref: fields.text({ label: "Link URL or path (optional)" }),
            style: fields.select({
              label: "Bar style",
              options: [
                { label: "Gold", value: "gold" },
                { label: "Teal", value: "teal" },
                { label: "Dark ink", value: "dark" },
              ],
              defaultValue: "gold",
            }),
          },
          { label: "Announcement bar" },
        ),
        socialLinks: fields.array(
          fields.object({
            label: fields.text({ label: "Label (e.g. Instagram, X, LinkedIn)", validation: { isRequired: true } }),
            url: fields.url({ label: "URL", validation: { isRequired: true } }),
          }),
          {
            label: "Social media links",
            description: "Shown in the footer when added.",
            itemLabel: (props) => props.fields.label.value || "Social link",
          },
        ),
        theme: fields.object(
          {
            primaryColor: fields.text({ label: "Primary teal (hex)", defaultValue: "#0e6b69" }),
            primaryDarkColor: fields.text({ label: "Dark teal (hex)", defaultValue: "#0b4f4e" }),
            accentColor: fields.text({ label: "Accent gold (hex)", defaultValue: "#c9a24b" }),
            accentLightColor: fields.text({ label: "Light gold (hex)", defaultValue: "#ecd9a5" }),
          },
          { label: "Brand colors (hex)" },
        ),
      },
    }),

    navigation: singleton({
      label: "Header & Footer",
      path: "src/content/singletons/navigation",
      format: { data: "json" },
      schema: {
        headerLinks: fields.array(
          fields.object({
            label: fields.text({ label: "Label", validation: { isRequired: true } }),
            href: fields.text({ label: "URL or path (e.g. /blog)", validation: { isRequired: true } }),
            visibility: fields.select({
              label: "Visibility",
              options: [
                { label: "Always visible", value: "always" },
                { label: "Tablet & desktop (md+)", value: "md" },
                { label: "Desktop only (lg+)", value: "lg" },
              ],
              defaultValue: "always",
            }),
          }),
          {
            label: "Header navigation links",
            itemLabel: (props) => `${props.fields.label.value || "Link"} → ${props.fields.href.value || ""}`,
          },
        ),
        headerCta: fields.object(
          {
            enabled: fields.checkbox({ label: "Show header CTA button", defaultValue: true }),
            label: fields.text({ label: "Button label", defaultValue: "Newsletter" }),
            href: fields.text({ label: "Button link", defaultValue: "/#newsletter" }),
          },
          { label: "Header CTA button" },
        ),
        footer: fields.object(
          {
            description: fields.text({
              label: "Footer about text",
              multiline: true,
              defaultValue:
                "An independent informational blog covering life, work, business and travel across the United Arab Emirates. Articles are written for general information and do not constitute legal, tax or financial advice.",
            }),
            locationLine: fields.text({
              label: "Location line",
              defaultValue: "Dubai · Abu Dhabi · Sharjah · Across all seven emirates",
            }),
            topicsHeading: fields.text({ label: "Topics column heading", defaultValue: "Topics" }),
            exploreHeading: fields.text({ label: "Explore column heading", defaultValue: "Explore" }),
            exploreLinks: fields.array(
              fields.object({
                label: fields.text({ label: "Label", validation: { isRequired: true } }),
                href: fields.text({ label: "URL or path", validation: { isRequired: true } }),
              }),
              {
                label: "Explore column links",
                itemLabel: (props) => props.fields.label.value || "Link",
              },
            ),
            showShareBar: fields.checkbox({ label: "Show 'Share site' buttons in footer", defaultValue: true }),
            shareTitle: fields.text({
              label: "Share message text",
              defaultValue: "Khaleej Journal — Guides & Stories from the UAE",
            }),
            shareLabel: fields.text({ label: "Share label", defaultValue: "Share site" }),
            copyrightText: fields.text({
              label: "Copyright text (year is added automatically)",
              defaultValue: "Khaleej Journal. Made for readers in the UAE.",
            }),
            showEditorLinks: fields.checkbox({
              label: "Show subtle CMS & Inbox links in footer",
              defaultValue: true,
            }),
            cmsLinkLabel: fields.text({ label: "CMS link label", defaultValue: "CMS" }),
            inboxLinkLabel: fields.text({ label: "Inbox / admin link label", defaultValue: "Editor sign in" }),
          },
          { label: "Footer" },
        ),
      },
    }),

    homepage: singleton({
      label: "Homepage",
      path: "src/content/singletons/homepage",
      format: { data: "json" },
      schema: {
        hero: fields.object(
          {
            eyebrow: fields.text({ label: "Eyebrow pill", defaultValue: "Independent UAE journal" }),
            headline: fields.text({
              label: "Headline (main text)",
              defaultValue: "The UAE, explained by the people who",
            }),
            headlineHighlight: fields.text({
              label: "Headline (gold highlighted ending)",
              defaultValue: "live and build here.",
            }),
            subtitle: fields.text({
              label: "Subtitle",
              multiline: true,
            }),
            backgroundImage: fields.image({
              label: "Upload hero background image (optional)",
              directory: "public/images/site",
              publicPath: "/images/site/",
            }),
            backgroundImageUrl: fields.url({
              label: "Or hero background image URL",
            }),
            backgroundImageAlt: fields.text({
              label: "Hero image alt text",
              defaultValue: "Dubai skyline at dusk",
            }),
            primaryCtaLabel: fields.text({ label: "Primary button label", defaultValue: "Explore articles" }),
            primaryCtaHref: fields.text({ label: "Primary button link", defaultValue: "/blog" }),
            secondaryCtaLabel: fields.text({ label: "Secondary button label", defaultValue: "Browse topics" }),
            secondaryCtaHref: fields.text({ label: "Secondary button link", defaultValue: "#topics" }),
            popularBoxEnabled: fields.checkbox({ label: "Show 'Popular right now' box", defaultValue: true }),
            popularBoxTitle: fields.text({ label: "Popular box heading", defaultValue: "Popular right now" }),
            popularBoxCount: fields.integer({
              label: "Number of links in popular box",
              defaultValue: 3,
              validation: { min: 1, max: 6 },
            }),
            useLiveStats: fields.checkbox({
              label: "Use live article & category counts for the first two stats",
              defaultValue: true,
            }),
            stats: fields.array(
              fields.object({
                value: fields.text({ label: "Value", validation: { isRequired: true } }),
                label: fields.text({ label: "Label", validation: { isRequired: true } }),
              }),
              {
                label: "Hero stat tiles (3 recommended)",
                itemLabel: (props) => `${props.fields.value.value || ""} ${props.fields.label.value || ""}`.trim() || "Stat",
              },
            ),
          },
          { label: "Hero section" },
        ),
        featuredSection: fields.object(
          {
            enabled: fields.checkbox({ label: "Show featured article section", defaultValue: true }),
            eyebrow: fields.text({ label: "Eyebrow", defaultValue: "Featured" }),
            heading: fields.text({ label: "Heading", defaultValue: "Editor's pick this week" }),
            defaultBadge: fields.text({ label: "Default badge text", defaultValue: "Featured Guide" }),
          },
          { label: "Featured article section" },
        ),
        latestSection: fields.object(
          {
            enabled: fields.checkbox({ label: "Show latest articles section", defaultValue: true }),
            eyebrow: fields.text({ label: "Eyebrow", defaultValue: "Latest" }),
            heading: fields.text({ label: "Heading", defaultValue: "Fresh from the journal" }),
            viewAllLabel: fields.text({ label: "View all link text", defaultValue: "All articles →" }),
            count: fields.integer({
              label: "Number of cards to display",
              defaultValue: 6,
              validation: { min: 3, max: 12 },
            }),
          },
          { label: "Latest articles section" },
        ),
        trendingSection: fields.object(
          {
            enabled: fields.checkbox({ label: "Show most-read trending strip", defaultValue: true }),
            eyebrow: fields.text({ label: "Eyebrow", defaultValue: "Trending" }),
            heading: fields.text({ label: "Heading", defaultValue: "Most read guides" }),
            viewAllLabel: fields.text({ label: "See all link text", defaultValue: "See all →" }),
            count: fields.integer({
              label: "Number of cards to display",
              defaultValue: 4,
              validation: { min: 2, max: 8 },
            }),
          },
          { label: "Most read / trending section" },
        ),
        topicsSection: fields.object(
          {
            enabled: fields.checkbox({ label: "Show topics directory", defaultValue: true }),
            eyebrow: fields.text({ label: "Eyebrow", defaultValue: "Topics" }),
            heading: fields.text({ label: "Heading", defaultValue: "Browse by what matters to you" }),
          },
          { label: "Topics section" },
        ),
        newsletterSection: fields.object(
          {
            enabled: fields.checkbox({ label: "Show newsletter banner", defaultValue: true }),
            eyebrow: fields.text({ label: "Eyebrow", defaultValue: "Weekly digest" }),
            heading: fields.text({ label: "Heading", defaultValue: "Stay informed across the Emirates" }),
            description: fields.text({
              label: "Description",
              multiline: true,
              defaultValue:
                "One short email every Sunday with our newest UAE guides, practical explainers and weekend ideas. No spam, unsubscribe anytime.",
            }),
            placeholder: fields.text({ label: "Email input placeholder", defaultValue: "Enter your email address" }),
            buttonLabel: fields.text({ label: "Button label", defaultValue: "Join the digest" }),
          },
          { label: "Newsletter banner" },
        ),
      },
    }),

    blogPage: singleton({
      label: "Articles & Reader",
      path: "src/content/singletons/blog-page",
      format: { data: "json" },
      schema: {
        eyebrow: fields.text({ label: "Library eyebrow", defaultValue: "Articles" }),
        heading: fields.text({ label: "Library heading", defaultValue: "The Khaleej Journal library" }),
        subtitle: fields.text({
          label: "Library subtitle",
          multiline: true,
          defaultValue:
            "In-depth guides, practical checklists and local stories covering life, work and business across the UAE.",
        }),
        searchPlaceholder: fields.text({
          label: "Search input placeholder",
          defaultValue: "Search articles, e.g. visa, VAT, Dubai",
        }),
        searchButtonLabel: fields.text({ label: "Search button label", defaultValue: "Search" }),
        emptyTitle: fields.text({ label: "No-results heading", defaultValue: "No articles found" }),
        emptyDescription: fields.text({
          label: "No-results text",
          defaultValue: "Try a different keyword or browse all topics.",
        }),
        clearFiltersLabel: fields.text({ label: "Clear filters link text", defaultValue: "Clear filters" }),
        articleSettings: fields.object(
          {
            showShareBar: fields.checkbox({ label: "Show share buttons on articles", defaultValue: true }),
            shareLabel: fields.text({ label: "Share label", defaultValue: "Share" }),
            showAuthorBio: fields.checkbox({ label: "Show author bio card below article", defaultValue: true }),
            showTags: fields.checkbox({ label: "Show article tags", defaultValue: true }),
            relatedHeading: fields.text({ label: "Related articles heading", defaultValue: "Keep reading" }),
            backToAllLabel: fields.text({ label: "Back link text", defaultValue: "← Back to all articles" }),
          },
          { label: "Article detail settings" },
        ),
        inlineNewsletter: fields.object(
          {
            enabled: fields.checkbox({ label: "Show newsletter box below articles", defaultValue: true }),
            eyebrow: fields.text({ label: "Eyebrow", defaultValue: "Weekly digest" }),
            heading: fields.text({ label: "Heading", defaultValue: "Enjoyed this guide?" }),
            description: fields.text({
              label: "Description",
              multiline: true,
              defaultValue: "Get our newest UAE articles, checklists and local tips delivered once a week.",
            }),
            placeholder: fields.text({ label: "Email input placeholder", defaultValue: "Enter your email address" }),
            buttonLabel: fields.text({ label: "Button label", defaultValue: "Join the digest" }),
          },
          { label: "Inline newsletter box (under articles)" },
        ),
        seoTitle: fields.text({ label: "SEO title", defaultValue: "Articles" }),
        seoDescription: fields.text({
          label: "SEO description",
          multiline: true,
          defaultValue: "Practical guides and stories on UAE business, tax, property, visas, careers, lifestyle and travel.",
        }),
      },
    }),

    aboutPage: singleton({
      label: "About Page",
      path: "src/content/singletons/about-page",
      format: { data: "json" },
      schema: {
        eyebrow: fields.text({ label: "Eyebrow", defaultValue: "About us" }),
        heading: fields.text({
          label: "Heading",
          defaultValue: "Practical, plain-English writing about life in the UAE.",
        }),
        intro: fields.text({ label: "Intro paragraph", multiline: true }),
        pillars: fields.array(
          fields.object({
            emoji: fields.text({ label: "Emoji", defaultValue: "✨" }),
            title: fields.text({ label: "Title", validation: { isRequired: true } }),
            description: fields.text({ label: "Description", multiline: true, validation: { isRequired: true } }),
          }),
          {
            label: "Value pillars (3 cards)",
            itemLabel: (props) => props.fields.title.value || "Pillar",
          },
        ),
        topicsEyebrow: fields.text({ label: "Topics section eyebrow", defaultValue: "What we cover" }),
        topicsHeading: fields.text({ label: "Topics section heading", defaultValue: "Our core beats" }),
        contributorsEyebrow: fields.text({ label: "Contributors eyebrow", defaultValue: "Contributors" }),
        contributorsHeading: fields.text({ label: "Contributors heading", defaultValue: "Meet the writers" }),
        cta: fields.object(
          {
            heading: fields.text({ label: "CTA heading", defaultValue: "Have a story idea or feedback?" }),
            description: fields.text({
              label: "CTA description",
              multiline: true,
              defaultValue: "We welcome reader questions, corrections, contributor pitches and general collaboration inquiries.",
            }),
            buttonLabel: fields.text({ label: "Button label", defaultValue: "Get in touch →" }),
            buttonHref: fields.text({ label: "Button link", defaultValue: "/contact" }),
            showNewsletter: fields.checkbox({ label: "Show newsletter form beside CTA", defaultValue: true }),
            newsletterLabel: fields.text({ label: "Newsletter eyebrow", defaultValue: "Weekly digest" }),
          },
          { label: "Bottom CTA box" },
        ),
        seoTitle: fields.text({ label: "SEO title", defaultValue: "About" }),
        seoDescription: fields.text({
          label: "SEO description",
          multiline: true,
          defaultValue:
            "About Khaleej Journal — an independent informational blog covering life, business and travel in the UAE.",
        }),
      },
    }),

    contactPage: singleton({
      label: "Contact Page",
      path: "src/content/singletons/contact-page",
      format: { data: "json" },
      schema: {
        eyebrow: fields.text({ label: "Eyebrow", defaultValue: "Contact" }),
        heading: fields.text({ label: "Heading", defaultValue: "Get in touch with our desk" }),
        intro: fields.text({ label: "Intro paragraph", multiline: true }),
        infoCards: fields.array(
          fields.object({
            eyebrow: fields.text({ label: "Card heading", validation: { isRequired: true } }),
            description: fields.text({ label: "Card text", multiline: true, validation: { isRequired: true } }),
          }),
          {
            label: "Info cards (left column)",
            itemLabel: (props) => props.fields.eyebrow.value || "Card",
          },
        ),
        locationLabel: fields.text({ label: "Location heading", defaultValue: "Location" }),
        locationText: fields.text({
          label: "Location text",
          defaultValue: "Dubai & Abu Dhabi, United Arab Emirates",
        }),
        contactEmail: fields.text({ label: "Public contact email", defaultValue: "hello@khaleejjournal.ae" }),
        inquiryTopics: fields.array(
          fields.object({
            value: fields.text({
              label: "Key (lowercase, e.g. partnership)",
              validation: { isRequired: true },
            }),
            label: fields.text({ label: "Display label", validation: { isRequired: true } }),
          }),
          {
            label: "Form topic dropdown options",
            itemLabel: (props) => props.fields.label.value || "Topic",
          },
        ),
        submitLabel: fields.text({ label: "Submit button label", defaultValue: "Send message" }),
        successMessage: fields.text({
          label: "Success message",
          multiline: true,
          defaultValue: "Thank you for reaching out. Our editorial team has received your message.",
        }),
        seoTitle: fields.text({ label: "SEO title", defaultValue: "Contact" }),
        seoDescription: fields.text({
          label: "SEO description",
          multiline: true,
          defaultValue:
            "Reach the Khaleej Journal editorial team with questions, feedback, story tips or collaboration inquiries.",
        }),
      },
    }),

    privacyPage: singleton({
      label: "Privacy & Policy",
      path: "src/content/singletons/privacy-page",
      format: { contentField: "content" },
      entryLayout: "content",
      schema: {
        eyebrow: fields.text({ label: "Eyebrow", defaultValue: "Policies" }),
        heading: fields.text({ label: "Heading", defaultValue: "Privacy & editorial policy" }),
        lastUpdated: fields.text({ label: "Last updated text", defaultValue: "2026" }),
        seoTitle: fields.text({ label: "SEO title", defaultValue: "Privacy & Editorial Policy" }),
        seoDescription: fields.text({
          label: "SEO description",
          multiline: true,
          defaultValue: "How Khaleej Journal handles reader privacy, newsletter emails and editorial standards.",
        }),
        content: fields.markdoc({
          label: "Policy body",
          extension: "mdoc",
          options: {
            heading: [2, 3, 4],
            bold: true,
            italic: true,
            blockquote: true,
            orderedList: true,
            unorderedList: true,
            link: true,
            divider: true,
          },
        }),
      },
    }),

    promoSlots: singleton({
      label: "Promo & Partner Banners",
      path: "src/content/singletons/promo-slots",
      format: { data: "json" },
      schema: {
        homepageBanner: promoBannerFields("Homepage banner (between Latest and Trending)"),
        blogIndexBanner: promoBannerFields("Articles page banner (below filters)"),
        articleTopBanner: promoBannerFields("Article top banner (above article body)"),
        articleBottomBanner: promoBannerFields("Article bottom banner (below article body)"),
      },
    }),
  },
});
