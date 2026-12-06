# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm install        # install dependencies
npm run dev        # dev server at http://localhost:3000
npm run build      # production build (also type-checks)
npm run lint       # ESLint (eslint-config-next)
```

There is no test suite. Use `npm run build` and `npm run lint` to validate changes.

## Stack

Next.js 16 (App Router, React 19), TypeScript, Tailwind CSS v4, shadcn/ui on Radix (`src/components/ui/`, config in `components.json`), Motion for animation. Import alias `@/` → `src/`.

## Architecture: Google Sheets as the CMS

All dynamic content comes from Google Sheets published as CSV — there is no database or CMS. The README documents every sheet's columns and the Site Content keys; keep it in sync when you add a column or key.

- `src/lib/csv.ts` — `fetchAndParseCSV(url, { fallbackCsvText, tags, revalidate })` fetches with Next's data cache (default 1h) and parses with PapaParse (`header: true`, so rows are keyed by the sheet's column headers). If the URL is missing or the fetch fails, it parses `fallbackCsvText` instead.
- One module per data source in `src/lib/`: `sermons.ts`, `quick-links.ts`, `site-content.ts`, `tenure.ts` (tenures + executives, joined on `Tenure ID`), `give.ts` (giving projects). Each module:
  - embeds a mock/fallback CSV string with the **same column headers as the live sheet** — the site runs with no `.env` using these, so changing column names means updating both the mock and the parsing code;
  - reads its URL from an env var (`NEXT_PUBLIC_SERMONS_CSV_URL`, `NEXT_PUBLIC_QL_CSV_URL`, `NEXT_PUBLIC_SITE_CONTENT_CSV_URL`, `TENURES_CSV_URL`, `EXECUTIVES_CSV_URL`, `GIVING_PROJECTS_CSV_URL`);
  - exports a cache tag constant (`SERMONS_TAG`, `QUICK_LINK_TAG`, `SITE_CONTENT_TAG`, `TENURE_TAG`, `GIVING_TAG`).
- `src/app/api/revalidate/route.ts` — `GET /api/revalidate?secret=...&tags=a,b` calls `revalidateTag`. With no `tags` it clears every tag; **a new data source must have its tag added to this "clear all" list.**
- Site Content is a key/value sheet (`getSiteContent()` returns a `Record<string,string>`). Code looks keys up by exact name and should fall back to a baked-in default when a key is missing.

## Routing notes

- Quick-link redirects: both `src/app/[slug]/route.ts` and `src/app/ql/[slug]/route.ts` look up a Quick Links row by `Slug` and 307-redirect to its URL (so `/join` and `/ql/join` both work). Site Content link values like `/ql/join` rely on this. Adding a new top-level page avoids collisions only because static routes take priority over `[slug]`.
- Tenures: the newest tenure (sorted by `Period`, parsed in `tenure-date.ts`) is shown on `/about`; every tenure gets `/tenures/[slug]`, with the slug derived from its `Name` via `slugify`. The section components in `src/components/about/` are shared by both pages. Starting a new tenure is a data-only change — no code edits.
- Tenure speeches use a small custom markdown renderer in `src/lib/speech-markdown.tsx` (paragraphs, `**bold**`, `*italic*`, `>` pull quotes) — not a full markdown library.

## Images

Remote images via `next/image` are only allowed from `img.youtube.com` and `res.cloudinary.com` (`next.config.ts`); add a `remotePatterns` entry for any new host.

Note: the README's project-structure section mentions `lib/archive.ts`; the actual file is `lib/tenure.ts`.
