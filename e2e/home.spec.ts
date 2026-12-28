import { expect, test } from '@playwright/test';
import { INVOICESCRAFT, TRACEATA } from '../src/site';
import { stubThirdParties } from './pages';

test.beforeEach(async ({ page }) => {
  await stubThirdParties(page);
  await page.goto('/');
});

test('shows three app screenshots, each loaded and described', async ({ page }) => {
  const shots = page.getByRole('region', { name: 'Screenshots of Roomier' }).getByRole('img');
  await expect(shots).toHaveCount(3);
  for (const shot of await shots.all()) {
    await shot.scrollIntoViewIfNeeded();
    await expect(shot).toHaveAttribute('alt', /\S/);
    await expect.poll(() => shot.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBe(600);
  }
});

test('features our other products with links to them', async ({ page }) => {
  const more = page.getByRole('region', { name: 'More from us' });
  await expect(more.getByRole('heading', { level: 3 })).toHaveText([TRACEATA.name, INVOICESCRAFT.name]);
  await expect(more.getByRole('link', { name: /on the App Store/ })).toHaveAttribute('href', TRACEATA.appStoreUrl);
  await expect(more.getByRole('link', { name: /Get More Info/ })).toHaveAttribute('href', TRACEATA.site);
  await expect(more.getByRole('link', { name: `Visit ${INVOICESCRAFT.name}` })).toHaveAttribute(
    'href',
    INVOICESCRAFT.site,
  );
});

test('the screenshot strip scrolls with the keyboard on a phone', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'all three screenshots fit on a wide screen');
  const strip = page.getByRole('region', { name: 'Screenshots of Roomier' });
  await strip.focus();
  await expect(strip).toBeFocused();
  // WebKit can drop a key pressed right after the page loads, so press until the strip moves.
  await expect(async () => {
    await page.keyboard.press('ArrowRight');
    await expect.poll(() => strip.evaluate((el) => el.scrollLeft), { timeout: 500 }).toBeGreaterThan(0);
  }).toPass({ timeout: 5000 });
});
