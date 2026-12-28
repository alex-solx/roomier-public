// @ts-check
// Sends every URL in the live sitemap to IndexNow. Run by the deploy workflow after a publish.
import { indexNowBody, locsFromSitemap } from '../src/lib/indexnow.ts';
import { INDEXNOW_KEY, SITE_URL } from '../src/site.ts';

async function read(/** @type {string} */ url) {
  const response = await fetch(url, { signal: AbortSignal.timeout(30_000) });
  if (!response.ok) throw new Error(`${response.status} from ${url}`);
  return response.text();
}

const sitemaps = locsFromSitemap(await read(`${SITE_URL}/sitemap-index.xml`));
const urls = (await Promise.all(sitemaps.map(read))).flatMap(locsFromSitemap);
const body = indexNowBody(urls, SITE_URL, INDEXNOW_KEY);
if (!body) throw new Error('The sitemap lists no URLs.');

const response = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'content-type': 'application/json; charset=utf-8' },
  body: JSON.stringify(body),
  signal: AbortSignal.timeout(30_000),
});
if (!response.ok) throw new Error(`IndexNow answered ${response.status}: ${await response.text()}`);
console.log(`IndexNow accepted ${body.urlList.length} URLs (${response.status}).`);
