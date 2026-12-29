# Deploying to Vercel, Admin Setup & Securing Confidential Info

This guide walks you through replacing your existing Vercel site (`https://continuumlabs-portfolio-mu.vercel.app/`), configuring the secure `/admin` dashboard, and keeping confidential credentials out of your public codebase.

---

## 1. Security Fixes Made vs. Your Previous Site

- **Admin credentials moved off the browser:** Your previous site hardcoded the admin username and password in plain client-side JavaScript and relied on `localStorage` without server-side API checks. This build verifies `ADMIN_USERNAME` and `ADMIN_PASSWORD` strictly on the server with constant-time comparison, issues an **HttpOnly HMAC-signed session cookie**, and guards `POST`/`PUT`/`DELETE /api/projects` and `PUT /api/site-settings`.
- **Formspree ID moved off the browser:** `FORMSPREE_ENDPOINT` is now read only by `src/app/api/contact/route.ts` on the server.
- **Important:** Because your previous password was visible in the old public JavaScript bundle, **choose a brand-new strong password** for `ADMIN_PASSWORD` in Vercel and do not reuse the old one.

---

## 2. Environment Variables to Set in Vercel

In **Vercel Dashboard → Your Project → Settings → Environment Variables**, add:

| Key | Value | Environments |
| --- | --- | --- |
| `FORMSPREE_ENDPOINT` | `https://formspree.io/f/YOUR_FORM_ID` | Production, Preview, Development |
| `ADMIN_USERNAME` | Your chosen admin username (e.g. `admin`) | Production, Preview, Development |
| `ADMIN_PASSWORD` | A new strong password (16+ chars) | Production, Preview, Development |
| `ADMIN_SESSION_SECRET` | Random hex string (`openssl rand -hex 32`) | Production, Preview, Development |
| `UPSTASH_REDIS_REST_URL` | Auto-added when you connect Upstash Redis | Production, Preview, Development |
| `UPSTASH_REDIS_REST_TOKEN` | Auto-added when you connect Upstash Redis | Production, Preview, Development |

> **Golden Rule:** Never prefix secrets with `NEXT_PUBLIC_`. Anything starting with `NEXT_PUBLIC_` is bundled into browser JavaScript.

---

## 3. Enabling Live `/admin` Persistence on Vercel (Free)

Vercel's serverless filesystem is read-only in production. Locally, `/admin` saves to `data/portfolio-store.json`. On Vercel, connect Upstash Redis in 30 seconds so every edit you make in `/admin` persists permanently:

1. Open your project in **Vercel Dashboard → Storage (or Marketplace)**.
2. Click **Create / Connect Database → Upstash Redis** (Free tier is more than enough for a portfolio).
3. Link it to your portfolio project — Vercel automatically adds `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` (or `KV_REST_API_URL` / `KV_REST_API_TOKEN`, both are supported automatically by `src/lib/contentStore.ts`).
4. Click **Redeploy** on your latest deployment. The badge in `/admin` will switch to **Redis / KV Live Persistence**.

---

## 4. Replacing Your Existing Website on Vercel

### Option A — Keep Your Exact URL (`continuumlabs-portfolio-mu.vercel.app`) via GitHub
1. Back up your old repo: `git checkout -b backup-v1 && git push origin backup-v1`.
2. Switch to `main` (`git checkout main`), replace the files with this workspace (keep `.git/` and never copy `.env.local`).
3. Verify `.env.local` is not staged (`git status`), then commit and push:
   ```bash
   git add .
   git commit -m "Launch animated ContinuumLabs portfolio with secure admin console"
   git push origin main
   ```
4. Add the Environment Variables from Section 2 + Upstash Redis from Section 3 in Vercel, then click **Redeploy**.

### Option B — Deploy Directly with Vercel CLI
```bash
npm i -g vercel
vercel login
vercel link
vercel --prod
```

---

## 5. Using the Admin Dashboard

- Visit `/admin` (redirects to `/admin/login` when signed out).
- **Projects tab:** Add, edit, or delete projects (title, category, description, key highlights, tech stack, emoji/image icon, animated banner theme, gradient swatch, download link, and live demo URL).
- **Site Content & Links tab:** Update your brand name, availability badge, role tag, hero headline/subtitle, rotating specialties, email, GitHub, and LinkedIn links live.
- **Copy JSON button:** Copies a full JSON backup of your projects and settings to your clipboard anytime.
