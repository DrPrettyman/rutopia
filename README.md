# Rutopia

Comic library site: **Home → Library → Series → Comic reader**. Next.js 16 (App Router) + Sanity (Studio embedded at `/studio`), deployed on Vercel.

## First-time setup

1. `npm install`
2. Create a Sanity project (or reuse one) and add a dataset:
   `npx sanity@latest init --env .env.local` (choose "create new project", dataset `production`),
   or create it at https://www.sanity.io/manage and copy the project ID.
3. `cp .env.example .env.local` and fill in `NEXT_PUBLIC_SANITY_PROJECT_ID`.
4. In sanity.io/manage → API → **CORS origins**, add `http://localhost:3000` and the live URL (tick *Allow credentials*). The embedded Studio won't log in without this.
5. `npm run dev` → site on http://localhost:3000, Studio on http://localhost:3000/studio

## Content model

| Type | What it is | Key fields |
|---|---|---|
| `library` | Homepage button (e.g. "Superhero comics") | title, slug, icon, colour, order |
| `series` | Icon inside a library (e.g. "Jellyman") | title, slug, library →, icon, order |
| `comic` | One readable comic | title, slug, series →, issueNumber, date, cover (optional; falls back to page 1), **pages** |
| `message` | Bulletin message on the homepage (newest 3, pinned one first) and `/bulletins` | body, date, urgent, pinned (only one) |

`pages` is an ordered array of **Page (scan)** (image + alt + optional transcript) and **Video** (file + optional poster + caption) items.

URLs: `/{library}/{series}/{comic}?p=3`

## Deploying (Vercel)

- Import the GitHub repo in Vercel; the Next.js preset needs no changes. Node 24 comes from `engines` in `package.json` (`.nvmrc` is for local nvm).
- Env vars: `NEXT_PUBLIC_SANITY_PROJECT_ID`, `NEXT_PUBLIC_SANITY_DATASET`, `SANITY_REVALIDATE_SECRET`.
- **Webhook** so new comics appear immediately: sanity.io/manage → API → Webhooks →
  URL `https://<site>/api/revalidate`, dataset `production`, trigger on create/update/delete,
  filter `_type in ["library", "series", "comic", "message"]`, secret = `SANITY_REVALIDATE_SECRET`, HTTP method POST.
  Without it, pages still refresh within an hour.

## Notes

- Images are resized by Sanity's CDN (custom `next/image` loader in `src/sanity/imageLoader.ts`); Vercel image optimisation is bypassed.
- The reader (`src/components/ComicReader.tsx`) uses plain `<img srcset>` and preloads the previous/next page. Arrow keys and swipe work.
- Videos are served straight from Sanity's file CDN. Fine for short clips. If they get long or numerous, look at the Sanity Mux plugin for proper streaming.
- Look: Mac OS 9 Platinum chrome on the Windows 95 clouds. Menus, titles and buttons use ChicagoFLF (public domain, `src/app/(site)/fonts/`); body text uses the system Geneva/Verdana stack.
- OS 9 icons (`public/macos9/`) are NineIcons bitmaps from the Platinum9 project, via the MacOS9 repo; no permissive licence is established for them. Library folder colours: `python3 scripts/build-folder-icons.py`.
- Homepage title: `public/title/*.webp` sprite strips built from `public/ComputerGifs` by `python3 scripts/build-title-sprites.py`.
