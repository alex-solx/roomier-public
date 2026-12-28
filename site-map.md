# Site map

The catalogue of everything on getroomier.com and where it lives. Read it before building (reuse first, skill `astro-components`); update it in the same change when you create, move, rename or delete a page, component or module.

## 1. Where new code goes

| You are adding…                                      | Put it in                                                             | Notes                                                                             |
| ---------------------------------------------------- | --------------------------------------------------------------------- | --------------------------------------------------------------------------------- |
| A page                                               | `src/pages/<slug>.astro` + an entry in `PAGES` (`src/site.ts`)        | `Base` layout                                                                     |
| A section used on 2+ pages                           | `src/components/<Name>.astro`                                         | Typed `Props`, tokens only, a11y inside                                           |
| Pure logic (math, parsing, formatting, data shaping) | `src/lib/<name>.ts`                                                   | Tier 1: unit test in `tests/`, add the file to `scripts/coverage/tier1-files.txt` |
| Browser behaviour for one component                  | `<script>` in that component                                          | Thin: call into `src/lib` or `src/scripts`; progressive enhancement               |
| Heavy browser work (file parsing)                    | `src/scripts/<tool>/` + a Web Worker                                  | Logic modules are Tier 1                                                          |
| Static data                                          | `src/data/` (JSON + a typed `index.ts` that validates it)             |                                                                                   |
| Site-wide constants, nav, JSON-LD builders           | `src/site.ts`                                                         | Single source of truth                                                            |
| Shared styles                                        | `src/styles/`                                                         | Design tokens only in `tokens.css`                                                |
| Images, icons, verification files                    | `public/`                                                             | Copied as is; version URLs with `?v=YYYYMMDD` when replaced                       |
| A moved or renamed URL                               | `redirects` in `astro.config.mjs`                                     | Old links must keep working                                                       |
| A browser check                                      | `e2e/*.spec.ts` (committed) or `e2e/scratch/` (throwaway, gitignored) |                                                                                   |

## 2. Pages (`src/pages/`)

| Route         | File            | What it is                                                                                                               |
| ------------- | --------------- | ------------------------------------------------------------------------------------------------------------------------ |
| `/`           | `index.astro`   | Home: what Roomier is, coming soon to the App Store, three app screenshots, and "More from us" (Traceata, InvoicesCraft) |
| `/privacy/`   | `privacy.astro` | Privacy policy for the app (photos, files, Dropbox) and the website; names Cloudflare Web Analytics                      |
| (any unknown) | `404.astro`     | Not-found page GitHub Pages serves for missing addresses; `noindex`                                                      |

## 3. Layouts and components

| Name            | File                                 | Responsibility                                                                                        |
| --------------- | ------------------------------------ | ----------------------------------------------------------------------------------------------------- |
| `Base`          | `src/layouts/Base.astro`             | `<html>`, `<head>` (title, description, canonical, OG, JSON-LD), page shell, Cloudflare Web Analytics |
| `SiteFooter`    | `src/components/SiteFooter.astro`    | Footer on every page: copyright and the links in `PAGES`                                              |
| `AppStoreBadge` | `src/components/AppStoreBadge.astro` | Apple's official "Download on the App Store" badge linking to the `href` it is given                  |
| `AppScreenshot` | `src/components/AppScreenshot.astro` | One 600 x 1304 app screenshot with alt text and a caption; `priority` for the first in view           |
| `ProductCard`   | `src/components/ProductCard.astro`   | Card for one of our other products: name, one line, links in the slot                                 |

## 4. Modules

| Module                   | Responsibility                                                                                                                                                     | Tier |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---- |
| `src/site.ts`            | Site name and URL, `SUPPORT_EMAIL`, `TRACEATA` and `INVOICESCRAFT` links, `PAGES`, `pageById`, `pageTitle`, `HOME_TITLE`, `OG_IMAGE`, `INDEXNOW_KEY`, `homeJsonLd` | 1    |
| `src/lib/source-file.ts` | `sourceFileFor(url, exists)`: the source file behind a URL, for the sitemap's `lastmod`                                                                            | 1    |
| `src/lib/indexnow.ts`    | `locsFromSitemap` and `indexNowBody`: which URLs to send to IndexNow                                                                                               | 1    |

## 5. Styles and assets

| File                                                                           | What                                                            |
| ------------------------------------------------------------------------------ | --------------------------------------------------------------- |
| `src/styles/tokens.css`                                                        | Design tokens: Light (default) and Dark colours, type, radii    |
| `public/images/app-store-badge.svg`                                            | Apple's official App Store badge (black, en-US), unaltered      |
| `public/images/app/*.webp`                                                     | App screenshots for the home page (simulator, sample data)      |
| `public/favicon.ico`, `favicon-48.png`, `icon-192.png`, `apple-touch-icon.png` | The app icon, for browser tabs, search results and home screens |
| `public/images/og.png`                                                         | Link-preview image, 1200 x 630 (`OG_IMAGE`)                     |
| `public/robots.txt`                                                            | Allows everything, points at the sitemap                        |
| `public/googlee4550cc591f2c7d4.html`                                           | Google Search Console ownership check; keep it, unchanged       |
| `public/BingSiteAuth.xml`                                                      | Bing Webmaster Tools ownership check; keep it, unchanged        |
| `public/11d3b3eaed77ffb15773624769ca43df.txt`                                  | IndexNow ownership key; must match `INDEXNOW_KEY`               |
| `CNAME`                                                                        | The custom domain, `getroomier.com`                             |

## 6. Tooling

| Path                           | What                                                                    |
| ------------------------------ | ----------------------------------------------------------------------- |
| `e2e/serve.mjs`                | Static server for `dist/` that behaves like GitHub Pages (tests only)   |
| `e2e/pages.ts`                 | `publishedPaths`, `stubThirdParties`, `collectProblems`                 |
| `e2e/smoke.spec.ts`            | Every published page: loads cleanly, SEO basics, axe, no overflow       |
| `e2e/home.spec.ts`             | Home: screenshots load, product links, keyboard scrolling of the strip  |
| `scripts/coverage/check.mjs`   | Tier 1 coverage gate (files in `tier1-files.txt`, `baseline.json`)      |
| `scripts/indexnow.mjs`         | Sends the live sitemap's URLs to IndexNow (run by the deploy workflow)  |
| `.github/workflows/ci.yml`     | `npm run verify` on PRs and `dev`                                       |
| `.github/workflows/deploy.yml` | Build and publish to GitHub Pages on push to `main`, then tell IndexNow |
