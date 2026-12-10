# MODZ STOP LTD — 3D Brand Showcase, Local SEO & Owner Portal

Official brand presence website for **MODZ STOP LTD** (`Normanton Road, Derby DE23 6RH · Tel/WhatsApp: 07784 513997`), featuring a full-bleed interactive 3D car studio, an in-browser **"Try Tint On Your Own Car"** photo studio, a pixel-aligned **Before / After Split-Wipe**, visual service Bento cards, smart WhatsApp booking, Derby local SEO architecture, and a mobile-friendly Owner Admin Dashboard.

---

## Deploying to Vercel (5 Minutes)

This repository is pre-configured for **Vercel** (`vercel.json` pinned to London `lhr1` UK edge, Node `24.x`, dual PostgreSQL + SQLite auto-init, and dual Vercel Blob + local media storage).

### 1. Import from GitHub on Vercel
1. Go to [vercel.com/new](https://vercel.com/new) and import this GitHub repository.
2. Add Environment Variables:
   - `NEXT_PUBLIC_SITE_URL` → your live URL (e.g. `https://modzstop.co.uk` or your `*.vercel.app` URL)
   - `AUTH_SECRET` → any random 64-character hex string
   - `ADMIN_SEED_EMAIL` → `admin@modzstop.co.uk`
   - `ADMIN_SEED_PASSWORD` → choose a strong owner password
3. Click **Deploy** — the site builds and runs immediately out of the box!

### 2. Enable Permanent Cloud Storage on Vercel (Free Tier — 2 Clicks)
By default, if no cloud storage variables are set on Vercel, the site runs in preview mode on ephemeral `/tmp` storage. To make Owner Admin photo uploads, service edits, and reviews persist permanently across deployments:
1. **Database:** In your Vercel Project → **Storage → Connect Store → Neon Postgres** (auto-sets `DATABASE_URL`). On the very next page load, the app automatically creates all tables and seeds MODZ STOP LTD's Derby data — zero manual migrations needed!
2. **Photo Uploads:** In your Vercel Project → **Storage → Create Database → Blob** (auto-sets `BLOB_READ_WRITE_TOKEN`). All Owner Admin photos uploaded from phone or laptop will automatically store on Vercel's global CDN.

### 3. Connect Your Domain & Boost Google Business Profile
1. Add your custom domain (e.g. `modzstop.co.uk`) in Vercel **Settings → Domains**.
2. Verify the domain in [Google Search Console](https://search.google.com/search-console) and submit `https://modzstop.co.uk/sitemap.xml`.
3. Add your live website URL + Instagram/TikTok/Facebook/LinkedIn links in both **Google Business Profile** and `/admin → Hours & Info` (syncs automatically into `LocalBusiness` JSON-LD `sameAs`).

---

## Local Development

```bash
npm install
npm run db:seed
npm run dev
```

- **Public Site:** `http://localhost:3000`
- **Owner Admin Portal:** `http://localhost:3000/admin`
- **Custom `.glb` 3D Car Drop-in:** See [`public/models/README.md`](./public/models/README.md)
