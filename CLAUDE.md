# CLAUDE.md

Rutopia: comic library site. Next.js 16 App Router, React 19, Tailwind 4, Sanity v6 (embedded Studio at `/studio`), Vercel.

## Commands
npm run dev | npm run build | npm run lint | npm run typecheck

## Layout
- `src/app/(site)/` public site (own root layout); `src/app/studio/` Studio (own root layout)
- Routes: `/` → `/[library]` → `/[library]/[series]` → `/[library]/[series]/[comic]?p=N`
- `src/sanity/schemaTypes/` library, series, comic (pages[] = comicImage | comicVideo)
- `src/sanity/lib/queries.ts` all GROQ; `types.ts` hand-written result types (keep in sync)
- `src/sanity/lib/client.ts` `sanityFetch()` returns null when Sanity isn't configured; all fetches tagged `sanity`
- `src/app/api/revalidate/route.ts` Sanity webhook → `revalidateTag("sanity", { expire: 0 })`

## Patterns
- Next 16: `params` is a Promise; `revalidateTag` takes a second arg.
- Images via Sanity CDN: `urlFor()` + custom next/image loader (`src/sanity/imageLoader.ts`); reader uses `<img srcset>` via `srcSetFor()`.
- Mid-90s Windows 95 look throughout. Utilities in `(site)/globals.css`: `win95-raised`, `win95-sunken`, `win95-field-thin`, `win95-button`; colours `win-*`; font `font-win` (body default).
- Building blocks: `Window` + `StatusBar` (`components/Window.tsx`), `ExplorerPane` / `IconGrid` / `ExplorerIcon` / `FolderIcon` (`components/Explorer.tsx`), `Breadcrumbs` (address bar). Taskbar header is `h-10`; `ComicReader` subtracts it.
