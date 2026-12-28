import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { locsFromSitemap } from '../src/lib/indexnow';
import { homeJsonLd } from '../src/site';
import { collectProblems, publishedPaths, stubThirdParties } from './pages';

for (const path of publishedPaths()) {
  test.describe(path, () => {
    for (const scheme of ['dark', 'light'] as const) {
      test(`loads cleanly (${scheme === 'dark' ? 'Dark' : 'Light'})`, async ({ page }) => {
        await page.emulateMedia({ colorScheme: scheme });
        await stubThirdParties(page);
        const problems = collectProblems(page);

        const response = await page.goto(path);
        expect(response?.status()).toBe(200);
        await expect(page.locator('h1')).toHaveCount(1);
        await expect(page).toHaveTitle(/\S/);
        await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /\S/);
        await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
          'href',
          new URL(path, 'https://getroomier.com').href,
        );

        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
        expect(overflow, 'page scrolls sideways').toBeLessThanOrEqual(0);

        const axe = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze();
        const serious = axe.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
        expect(serious.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual([]);

        expect(problems).toEqual([]);
      });
    }

    // Bing flags titles over ~65 characters and descriptions outside 25-160.
    test('title and description fit search-result length', async ({ page }) => {
      await page.goto(path);
      const title = await page.title();
      const description = (await page.locator('meta[name="description"]').getAttribute('content')) ?? '';
      expect(title.length, `title: ${title}`).toBeLessThanOrEqual(65);
      expect(description.length, `description: ${description}`).toBeGreaterThanOrEqual(25);
      expect(description.length, `description: ${description}`).toBeLessThanOrEqual(160);
    });
  });
}

test('search engines get a sitemap of exactly the published pages', async ({ request }) => {
  const robots = await (await request.get('/robots.txt')).text();
  expect(robots).toContain('Sitemap: https://getroomier.com/sitemap-index.xml');

  const index = await (await request.get('/sitemap-index.xml')).text();
  expect(locsFromSitemap(index)).toEqual(['https://getroomier.com/sitemap-0.xml']);
  const sitemap = await (await request.get('/sitemap-0.xml')).text();
  expect(locsFromSitemap(sitemap).toSorted()).toEqual(
    publishedPaths()
      .map((path) => new URL(path, 'https://getroomier.com').href)
      .toSorted(),
  );
});

test('the link-preview image and icons are served', async ({ page, request }) => {
  await page.goto('/');
  const image = await page.locator('meta[property="og:image"]').getAttribute('content');
  const icons = await page
    .locator('link[rel="icon"], link[rel="apple-touch-icon"]')
    .evaluateAll((links) => links.map((link) => link.getAttribute('href') ?? ''));
  expect(icons).toHaveLength(4);
  for (const url of [new URL(image ?? '').pathname, ...icons]) {
    const response = await request.get(url);
    expect(response.status(), url).toBe(200);
    expect(response.headers()['content-type'], url).toMatch(/^image\//);
  }
});

test('the home page carries structured data', async ({ page }) => {
  await page.goto('/');
  const json = await page.locator('script[type="application/ld+json"]').textContent();
  expect(JSON.parse(json ?? '')).toEqual(homeJsonLd());
});

test('unknown URLs get the 404 page, kept out of search', async ({ page }) => {
  await page.goto('/404.html');
  await expect(page.locator('h1')).toHaveCount(1);
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex');
  await expect(page.locator('link[rel="canonical"]')).toHaveCount(0);
});
