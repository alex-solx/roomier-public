# roomier-public

Public website for **Roomier** ([getroomier.com](https://getroomier.com)). The app itself lives in a
private repository.

## What is Roomier

Roomier is an iPhone app that helps you clean up your photo library: it finds what you probably
don't need (similar shots, screenshots, big old videos) and you decide what goes. Everything runs on
your iPhone: no account, no cloud, no analytics.

## The site

A static [Astro](https://astro.build) site served by GitHub Pages. No server, no cookies, no tracking beyond
cookieless Cloudflare Web Analytics.
Today it is a single placeholder page.

## Develop

```bash
npm install
npm run dev      # http://localhost:4321
npm run verify   # format, lint, types, unit tests + coverage, build, browser checks
```

See [CLAUDE.md](CLAUDE.md) for the stack, architecture and rules, and [site-map.md](site-map.md) for
what lives where.

## Deploy

Every push to `main` builds the site and publishes it to GitHub Pages
(`.github/workflows/deploy.yml`). The custom domain is `getroomier.com` (`CNAME`, and the Pages
settings of the repository).
