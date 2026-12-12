# Khaleej Journal

An informational UAE blog built with **Next.js 16 (App Router)**, **Keystatic CMS** (GitHub-backed), **Tailwind CSS v4**, **Drizzle ORM**, and **PostgreSQL**.

- **All content & site settings** live as clean `.mdoc` and `.json` files in `src/content/` (plus uploaded images in `public/images/`) and are edited visually inside **Keystatic CMS** at **`/keystatic`**.
- **Dynamic visitor data** (live article view counts, newsletter subscribers, and contact form inquiries) is stored in **PostgreSQL** and viewed in the **Inbox & Analytics** dashboard at **`/admin`**.

---

## What You Can Manage in Keystatic CMS (`/keystatic`)

| Section | Entry | What it controls |
|---|---|---|
| **Content** | **Articles** (`posts`) | Title, URL slug, excerpt, draft/published status, featured toggle, publish date, category, author, read time, tags, cover image upload or URL + fallback gradient/emoji, **Partner / Guest / Sponsored** toggle (badge, partner name, URL, disclosure, `rel="sponsored nofollow"`), per-post SEO overrides, and a full **Markdoc rich-text editor** (headings, lists, tables, blockquotes, code, images, **Callout** & **CTA / Partner** blocks). |
| **Content** | **Categories** (`categories`) | Add/edit/reorder categories, descriptions, emoji, footer visibility, and category SEO. |
| **Content** | **Authors** (`authors`) | Author profiles, roles, bios, avatar uploads, social/LinkedIn links, About page visibility, and sort order. |
| **Content** | **Custom Pages** (`pages`) | Create any new page at `/pages/<slug>` (e.g. Terms, Disclaimer, Write for Us) without touching code. |
| **Pages** | **Homepage** | Hero text, gold highlight, background image, CTA buttons, "Popular right now" box, stat tiles (with live counts toggle), plus enable/disable and headings for Featured, Latest, Trending, Topics, and Newsletter sections. |
| **Pages** | **Articles & Reader** | `/blog` headings, search labels, empty state, and article detail toggles (share bar, author bio, tags, related heading, inline newsletter box). |
| **Pages** | **About Page** | Eyebrow, headline, intro, value pillar cards, section headings, bottom CTA, and SEO. |
| **Pages** | **Contact Page** | Headings, intro, info cards, location, public email, **inquiry topic dropdown options**, submit button text, success message, and SEO. |
| **Pages** | **Privacy & Policy** | Full Markdoc-editable privacy & editorial policy page (`/privacy`). |
| **Site Settings** | **Brand, SEO & Theme** | Site name, logo monogram or uploaded logo, tagline, default SEO/OG metadata, Google Analytics ID, top **Announcement Bar**, social links, and **brand colors** (hex). |
| **Site Settings** | **Header & Footer** | Header navigation links (with responsive visibility), header CTA button, footer bio, location, Explore links, share bar, copyright text, and footer CMS/Inbox links. |
| **Site Settings** | **Promo & Partner Banners** | 4 optional banner slots (Homepage, Articles page, Article top, Article bottom) — all **disabled by default**, ready to switch on later for brand sponsorships. |

---

## Connecting Keystatic to GitHub (One-Time Setup)

By default (no GitHub env vars), Keystatic runs in **local mode** and edits files directly on disk. To connect GitHub so every edit creates a real commit (and works live on Vercel/Railway):

1. **Push this project to a GitHub repository** (e.g. `your-username/khaleej-journal`).
2. In your local `.env`, add:
   ```env
   NEXT_PUBLIC_KEYSTATIC_GITHUB_REPO=your-username/khaleej-journal
   ```
3. Run the app locally:
   ```bash
   npm install
   npm run dev
   ```
4. Open **`http://127.0.0.1:3000/keystatic`** (use `127.0.0.1`, not `localhost`, for GitHub OAuth).
5. Click **Create GitHub App**, name it (e.g. `Khaleej Journal CMS`), and install it on your repository.
6. Keystatic automatically writes these 4 variables into your local `.env`:
   - `KEYSTATIC_GITHUB_CLIENT_ID`
   - `KEYSTATIC_GITHUB_CLIENT_SECRET`
   - `KEYSTATIC_SECRET`
   - `NEXT_PUBLIC_KEYSTATIC_GITHUB_APP_SLUG`
7. **For your deployed live site (Vercel / Railway / Render):**
   - Copy all **5** Keystatic variables (`NEXT_PUBLIC_KEYSTATIC_GITHUB_REPO` + the 4 generated above) into your host's Environment Variables, along with `DATABASE_URL`.
   - In GitHub → **Settings → Developer settings → GitHub Apps → your app**, add your production callback URL:
     ```
     https://your-live-domain.com/api/keystatic/github/oauth/callback
     ```
   - Redeploy. Now anyone with write access to your GitHub repo can sign in at `https://your-live-domain.com/keystatic`, edit anything, create branches/PRs, and save — every save commits to GitHub and triggers an automatic redeploy!

> **Security note:** On public deployments (Vercel, Railway, Render), if `NEXT_PUBLIC_KEYSTATIC_GITHUB_REPO` is not set, `/keystatic` disables local-mode editing and shows a setup screen so your site can never be edited without GitHub login.

---

## Deploy for a Free Public Link

### Option 1: Vercel + Neon (Recommended)
1. Push this repo to **GitHub**.
2. Create a free PostgreSQL database at [neon.tech](https://neon.tech) and copy its `DATABASE_URL`.
3. Import your repo on [vercel.com](https://vercel.com) and add `DATABASE_URL` (plus the 5 Keystatic GitHub env vars above, and optional `ADMIN_EMAIL` / `ADMIN_PASSWORD`).
4. Click **Deploy**. On the first visit, PostgreSQL tables and initial view counts/sample inbox data are created automatically.

### Option 2: Railway (All-in-One)
1. Push this repo to **GitHub**.
2. On [railway.app](https://railway.app), create a project from your repo and add a **PostgreSQL** database.
3. Add `DATABASE_URL` (and the 5 Keystatic GitHub env vars) to your Next.js service, then click **Generate Domain**.

---

## Inbox & Analytics (`/admin`)
- Sign in at `/login` to view live article views, contact inquiries, and newsletter subscribers.
- Default credentials (if `ADMIN_EMAIL` / `ADMIN_PASSWORD` are not set): `admin@khaleejjournal.ae` / `Admin@2026`.
- The demo password hint is automatically hidden on public deployments.

## Local Development
```bash
cp .env.example .env   # set DATABASE_URL
npm install
npm run dev
```
- Website: `http://127.0.0.1:3000`
- Keystatic CMS: `http://127.0.0.1:3000/keystatic`
- Inbox & Analytics: `http://127.0.0.1:3000/admin`
