import { describe, expect, it } from 'vitest';
import { INVOICESCRAFT, PAGES, pageById, pageTitle, SITE_URL, TRACEATA, type SitePage } from '../src/site';

describe('PAGES', () => {
  it('lists the privacy page', () => {
    expect(pageById('privacy').href).toBe('/privacy/');
  });

  it('uses root-relative URLs with a trailing slash', () => {
    for (const page of PAGES) expect(page.href).toMatch(/^\/[a-z0-9-]+\/$/);
  });

  it('has no duplicate ids or URLs', () => {
    expect(new Set(PAGES.map((p) => p.id)).size).toBe(PAGES.length);
    expect(new Set(PAGES.map((p) => p.href)).size).toBe(PAGES.length);
  });
});

describe('pageById', () => {
  const pages: SitePage[] = [{ id: 'privacy', href: '/privacy/', nav: 'Privacy', footer: 'Privacy' }];

  it('returns the page with that id', () => {
    expect(pageById('privacy', pages).href).toBe('/privacy/');
  });

  it('throws for an id that is not in the list', () => {
    expect(() => pageById('privacy', [])).toThrow(/No page with id/);
  });
});

describe('pageTitle', () => {
  it('is the site name alone on the home page', () => {
    expect(pageTitle()).toBe('Roomier');
  });

  it('puts the page title before the site name', () => {
    expect(pageTitle('Page not found')).toBe('Page not found | Roomier');
  });
});

describe('SITE_URL', () => {
  it('is the custom domain over https, with no trailing slash', () => {
    expect(SITE_URL).toBe('https://getroomier.com');
  });
});

describe('TRACEATA', () => {
  it('links to its own site and its App Store listing over https', () => {
    expect(TRACEATA.site).toBe('https://traceata.com/');
    expect(TRACEATA.appStoreUrl).toMatch(/^https:\/\/apps\.apple\.com\/app\/id\d+$/);
  });
});

describe('INVOICESCRAFT', () => {
  it('links to its own site over https', () => {
    expect(INVOICESCRAFT.name).toBe('InvoicesCraft');
    expect(INVOICESCRAFT.site).toBe('https://invoicescraft.com/');
  });
});
