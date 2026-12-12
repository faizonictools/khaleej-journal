import type { Metadata } from "next";
import KeystaticApp from "./keystatic";
import { isGithubStorage } from "../../../keystatic.config";
import { isPublicDeployment } from "@/lib/site-url";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Khaleej Journal CMS",
  robots: { index: false, follow: false },
};

export default function KeystaticLayout() {
  // On a public deployment, require GitHub mode so the CMS is authenticated via GitHub OAuth
  // and edits commit straight to your repository (instead of an ephemeral filesystem).
  if (isPublicDeployment() && !isGithubStorage) {
    return (
      <div
        style={{
          minHeight: "100vh",
          display: "grid",
          placeItems: "center",
          padding: "2rem",
          background: "#fdfbf6",
          color: "#0d1b26",
          fontFamily: "ui-sans-serif, system-ui, -apple-system, sans-serif",
        }}
      >
        <div
          style={{
            maxWidth: "36rem",
            background: "#fff",
            border: "1px solid rgba(13,27,38,0.12)",
            borderRadius: "1.25rem",
            padding: "2rem",
            boxShadow: "0 12px 32px rgba(13,27,38,0.08)",
          }}
        >
          <p style={{ margin: 0, fontSize: "0.75rem", fontWeight: 700, letterSpacing: "0.14em", textTransform: "uppercase", color: "#0e6b69" }}>
            Keystatic CMS
          </p>
          <h1 style={{ margin: "0.75rem 0 0", fontSize: "1.6rem", lineHeight: 1.25 }}>
            Connect your GitHub repository
          </h1>
          <p style={{ margin: "0.75rem 0 0", fontSize: "0.95rem", lineHeight: 1.6, color: "#33434f" }}>
            Local file editing is disabled on public deployments for security. Add these environment
            variables in your hosting dashboard (e.g. Vercel / Railway) and redeploy to enable
            GitHub-backed editing:
          </p>
          <ul style={{ margin: "1rem 0 0", paddingLeft: "1.25rem", fontSize: "0.85rem", lineHeight: 1.9, fontFamily: "ui-monospace, monospace", color: "#0d1b26" }}>
            <li>NEXT_PUBLIC_KEYSTATIC_GITHUB_REPO=owner/repo</li>
            <li>NEXT_PUBLIC_KEYSTATIC_GITHUB_APP_SLUG=...</li>
            <li>KEYSTATIC_GITHUB_CLIENT_ID=...</li>
            <li>KEYSTATIC_GITHUB_CLIENT_SECRET=...</li>
            <li>KEYSTATIC_SECRET=...</li>
          </ul>
          <p style={{ margin: "1rem 0 0", fontSize: "0.85rem", lineHeight: 1.6, color: "#6b7a86" }}>
            Tip: Run <code>npm run dev</code> locally with <code>NEXT_PUBLIC_KEYSTATIC_GITHUB_REPO</code>{" "}
            set and open <code>http://127.0.0.1:3000/keystatic</code> — Keystatic&apos;s wizard will
            create the GitHub App and generate the other four keys automatically.
          </p>
          <a
            href="/"
            style={{
              display: "inline-block",
              marginTop: "1.25rem",
              fontSize: "0.875rem",
              fontWeight: 600,
              color: "#0e6b69",
              textDecoration: "none",
            }}
          >
            ← Back to website
          </a>
        </div>
      </div>
    );
  }

  return <KeystaticApp />;
}
