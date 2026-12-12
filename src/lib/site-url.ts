/**
 * Resolves the public base URL of the deployed site across common hosts
 * (explicit env var, Vercel, Railway, Render). Returns null when running locally.
 */
export function detectPublicSiteUrl(): string | null {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (explicit) return explicit.replace(/\/+$/, "");

  const vercelProd = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  if (vercelProd) return `https://${vercelProd.replace(/\/+$/, "")}`;

  const vercel = process.env.VERCEL_URL?.trim();
  if (vercel) return `https://${vercel.replace(/\/+$/, "")}`;

  const railway = process.env.RAILWAY_PUBLIC_DOMAIN?.trim();
  if (railway) return `https://${railway.replace(/\/+$/, "")}`;

  const render = process.env.RENDER_EXTERNAL_URL?.trim();
  if (render) return render.replace(/\/+$/, "");

  const netlify = process.env.URL?.trim();
  if (process.env.NETLIFY && netlify) return netlify.replace(/\/+$/, "");

  return null;
}

/** Public site URL with a canonical fallback for sitemap/robots generation. */
export function getSiteUrl(): string {
  return detectPublicSiteUrl() ?? "https://khaleejjournal.ae";
}

/** True when deployed on a public hosting platform (hides demo login hint). */
export function isPublicDeployment(): boolean {
  if (process.env.SHOW_DEMO_CREDENTIALS === "true") return false;
  return Boolean(
    process.env.NEXT_PUBLIC_SITE_URL ||
      process.env.VERCEL ||
      process.env.RAILWAY_ENVIRONMENT ||
      process.env.RENDER ||
      process.env.NETLIFY,
  );
}
