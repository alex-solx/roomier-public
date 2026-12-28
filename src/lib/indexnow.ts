/** Telling IndexNow (Bing, Yandex and others) which URLs to crawl again. Pure: `scripts/indexnow.mjs` does the fetching. */

export type IndexNowBody = { host: string; key: string; keyLocation: string; urlList: string[] };

/** Every `<loc>` in a sitemap or sitemap index, in order. */
export function locsFromSitemap(xml: string): string[] {
  return [...xml.matchAll(/<loc>\s*([^<]*?)\s*<\/loc>/g)].map((match) => (match[1] ?? '').replaceAll('&amp;', '&'));
}

/**
 * The request body for `urls` on `siteUrl`, whose key file is `/<key>.txt`. URLs on other hosts are left out (IndexNow
 * rejects the whole request for one); undefined when none are left.
 */
export function indexNowBody(urls: readonly string[], siteUrl: string, key: string): IndexNowBody | undefined {
  const { host } = new URL(siteUrl);
  const urlList = urls.filter((url) => new URL(url).host === host);
  if (urlList.length === 0) return undefined;
  return { host, key, keyLocation: new URL(`/${key}.txt`, siteUrl).href, urlList };
}
