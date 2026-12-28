# getroomier.com — Claude guide

**roomier-public** is the public website for **Roomier**, an on-device iPhone photo library cleaner (the app lives in a private repository, `photo-cleaner-app`). The site will explain the app, carry the privacy policy and support contact, and later may host a blog and free browser tools. It is a **static Astro site on GitHub Pages**: no server, no account, no database, no cookies, no tracking beyond Cloudflare Web Analytics.

This file is the Claude entry point. `AGENTS.md` is the shared agent guide and still applies. Project law lives in the skills under `.claude/skills/`. When they conflict with a generic habit, the project law wins.

## What's built

- **Home** (what Roomier is in a few lines, coming soon to the App Store, three app screenshots, and "More from us" with cards for Traceata and InvoicesCraft), **Privacy** (privacy policy for the app and the website) and **404**, with a small shared footer.
- **SEO foundations** — canonical URLs, trailing slashes, Open Graph cards, sitemap with git-based `lastmod`, link-preview image, structured data, IndexNow on deploy, `redirects` ready for moved URLs.
- **Design tokens** — Light and Dark in `src/styles/tokens.css`, following the app's look (native iOS, teal-green accent).

`site-map.md` lists every page, component and module.

## Stack

- **Astro 7**, static output (`build.format: 'directory'`, `trailingSlash: 'always'`), `@astrojs/sitemap`.
- **TypeScript strict** (`astro/tsconfigs/strict`) for every `.ts` file and `.astro` frontmatter/script. Plain JS only where a tool needs it (`astro.config.mjs`, `e2e/serve.mjs`, `scripts/`).
- **Node 26** (`.nvmrc`), npm.
- Tooling: **Vitest** (unit), **Playwright** + axe (browser checks), **astro check**, **ESLint** (typescript-eslint strict + astro), **Prettier** (+ astro plugin).
- **No new runtime or dev dependency without asking first.** No UI frameworks (React, Vue, Tailwind…): Astro components, plain CSS and small vanilla TS scripts.

## Commands

```bash
npm install
npm run dev            # http://localhost:4321
npm run build          # static site in dist/
npm run test           # Vitest unit tests
npm run test:coverage  # with coverage (writes coverage/coverage-summary.json)
npm run coverage:gate  # Tier 1 line coverage >= 90% and not below baseline
npm run test:e2e       # builds, then Playwright on every published page
npm run check          # astro check (types in .astro and .ts)
npm run lint           # ESLint
npm run format         # Prettier (format:check in CI)
npm run verify         # every gate, in CI order — must be green before work is done
```

Run one unit file: `npx vitest run tests/site.test.ts`. One e2e test: `npx playwright test -g "loads cleanly"`. Coverage files: `scripts/coverage/tier1-files.txt`, baseline `scripts/coverage/baseline.json` (`node scripts/coverage/check.mjs --update-baseline` only with a stated reason).

## Architecture

- **Pages** (`src/pages/`) are thin: they pick a layout/template, pass copy and data, and own their page-specific CSS (shared styles in `src/styles/`).
- **Layout** `src/layouts/Base.astro` owns `<head>` (meta, canonical, OG, JSON-LD), the page shell and the Cloudflare Web Analytics beacon.
- **Templates and components** (`src/components/`, none yet) are typed (`interface Props`), single-purpose and reused; a page never copies another page's markup.
- **`src/site.ts` is the single source of truth** for the site name, pages, nav and footer labels, the support address and JSON-LD builders. Content collections (`src/content.config.ts`, zod schemas) will hold blog posts when a blog is added.
- **Logic lives in pure TypeScript** (`src/lib/`, `src/data/`, `src/scripts/`), not in `.astro` frontmatter or inline scripts, so it is unit-tested. Heavy browser work runs in a Web Worker.
- **Client JS is the exception**: progressive enhancement only; every page works and reads well with scripts off.

## Product law (non-negotiable)

1. **On-device, honestly told.** Roomier's promise is that photos never leave the iPhone. The site matches it: no backend, no account, no cookies, no forms that send data, and no analytics beyond Cloudflare Web Analytics (cookieless, loaded by `Base.astro` on every page). A browser tool processes files on the device. Any third party a page contacts (an analytics beacon, a font host, an embed) is an owner decision and is named on the privacy page in the same change Claims about the app match what has shipped in the app. → skill: `astro-system-design`
2. **Copy law.** English only for now; each piece of copy has one home (`site.ts`, a content collection, or the page that owns it); `lang`/`og:locale` right; every image has meaningful `alt` (or `alt=""` when decorative). No locales without an owner decision. → skill: `i18n`
3. **Testing law.** Every documented rule, boundary and failure path in TypeScript gets a unit test in the **same change**. Tier 1 (pure logic) ≥ **90 %** line coverage, no silent regression; Tier 2 (page behaviour) is proven in Playwright; Tier 3 (`.astro` markup and CSS) is not unit-tested — extract logic into Tier 1. → skill: `testing-standards`
4. **Story workflow.** Feature work comes from `docs/WEB-index.md` (site stories are **WEB-NNN**, separate from the app's US-NNN). At most **one** story **In Progress**; statuses are only **New / In Progress / Completed / Archived / Postponed**; status and index change in the same commit as the code. → skills: `user-story-status`, `user-story-creation`
5. **Accessible and fast.** WCAG 2.2 AA in Light and Dark, keyboard reachable, visible focus, works from 320 px wide, respects reduced motion, no layout shift from media. → skill: `web-ux-ui`

## Coding rules (summary — full text in the skills)

- No `any`, no non-null `!`, no `as` casts that lie; narrow with guards. Discriminated unions for results and errors. `type` aliases, except Astro's `interface Props`.
- Format numbers, dates and units with `Intl` (`Intl.NumberFormat`, `Intl.DateTimeFormat`), never hand-built strings.
- Modern DOM: `querySelector<T>`, `addEventListener`, `AbortController`, `IntersectionObserver`, `<dialog>`, `hidden`; no jQuery-era patterns, no `innerHTML` with untrusted data.
- CSS: tokens from `tokens.css` (`var(--accent)`), no literal colours; logical properties and `clamp()` for fluid type; `@media (prefers-reduced-motion: reduce)` for motion.
- Images: explicit `width`/`height`, `loading="lazy"` below the fold, versioned URLs (`?v=YYYYMMDD`) when a file is replaced.
- URLs: root-relative with trailing slash; a moved page gets an entry in `redirects` (`astro.config.mjs`).
- `/** */` docs on non-obvious exports; comments explain why, not what.

## Skills (`.claude/skills/`)

| Skill                         | Apply when                                                                                                                                                               |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `typescript-coding-standards` | Writing or reviewing any TypeScript/JavaScript, including `.astro` frontmatter and `<script>`                                                                            |
| `astro-system-design`         | Architecture, data flow, routing, SEO structure, third parties, performance — always on for site work                                                                    |
| `web-ux-ui`                   | Building or reviewing any page or component — layout, responsive, a11y, motion, Light/Dark                                                                               |
| `astro-components`            | Creating or changing any `.astro` component, layout or page, or planning UI in a story — reuse or extend first                                                           |
| `testing-standards`           | Writing tests; judging whether a change is done                                                                                                                          |
| `i18n`                        | Adding or changing any visible copy, alt text, meta text or accessibility string                                                                                         |
| `user-story-creation`         | Authoring or revising `docs/WEB-NNN-*.md` (creator role — never implements)                                                                                              |
| `user-story-status`           | Starting/finishing a story; any status or index change                                                                                                                   |
| `browser-verify`              | After implementing anything visible, or when asked to check or screenshot a page: drive it with a scratch Playwright spec, check every acceptance criterion, fix, repeat |

Commands: `/implement-stories` (one fresh `story-implementer` agent per story), `/verify` (run every gate and report), `/new-story` (write a story with `user-story-creation`).

## Docs map

- `docs/WEB-index.md` — site story catalog, waves and **Current**. Start here for feature work.
- `docs/WEB-NNN-*.md` — one story per file; shipped ones move to `docs/archive/stories/`.
- `docs/testing-standards.md` — testing policy, tiers and definition of done.
- `site-map.md` — **map of the site**: pages, layouts, components, modules, where new code goes. Read before building; update when you add, move or remove something.
- `README.md` — overview, develop and deploy.

## Branches and deploy

Work on a branch, open PRs against **`dev`** (never `main`). Pushing to `main` deploys to GitHub Pages (`.github/workflows/deploy.yml`); `.github/workflows/ci.yml` runs `npm run verify` on every PR and on `dev`.

## Before calling work done

1. `npm run verify` green (format, lint, astro check, unit tests + coverage gate, build, e2e).
2. New logic has unit tests; Tier 1 coverage not below baseline (or the reason stated).
3. Visible changes checked with `browser-verify` at 375 px and 1280 px, Light and Dark.
4. Copy follows the `i18n` skill; new third parties are on the privacy page.
5. Story status + index updated in the same change, if implementing a story.
6. `site-map.md` has an entry for every page, component or module created, moved, renamed or deleted.
