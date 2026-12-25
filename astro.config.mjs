// @ts-check
import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { sourceFileFor } from './src/lib/source-file.ts';

const SITE = 'https://getroomier.com';

/**
 * When a page's source last changed, from git (needs full history: the deploy
 * workflow checks out with fetch-depth 0). Undefined when it can't be told.
 */
function lastChanged(/** @type {string} */ url) {
  const file = sourceFileFor(url, existsSync);
  if (!file) return undefined;
  try {
    const iso = execFileSync('git', ['log', '-1', '--format=%cI', '--', file], { encoding: 'utf8' }).trim();
    return iso || undefined;
  } catch {
    return undefined;
  }
}

export default defineConfig({
  site: SITE,
  trailingSlash: 'always',
  build: { format: 'directory' },
  // Keep source whitespace as written: compression drops the space where a line of
  // text wraps onto an inline element ("with the\n<a>" became "with the<a>").
  compressHTML: false,
  // Moved or renamed pages: old URL → new URL, so old links keep working.
  redirects: {},
  // Module workers (every `new Worker` passes type: 'module'), so a worker's dynamic imports stay separate chunks.
  vite: { worker: { format: 'es' } },
  integrations: [
    sitemap({
      serialize(item) {
        const lastmod = lastChanged(item.url);
        return lastmod ? { ...item, lastmod } : item;
      },
    }),
  ],
});
