import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import {
  homeJsonLd,
  INDEXNOW_KEY,
  INVOICESCRAFT,
  PAGES,
  pageById,
  pageTitle,
  SITE_URL,
  SUPPORT_EMAIL,
  TRACEATA,
  type SitePage,
} from '../src/site';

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
  it('says what the app does on the home page', () => {
    expect(pageTitle()).toBe('Roomier: free up space on your iPhone');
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

describe('homeJsonLd', () => {
  it('names the site and its publisher, with absolute URLs', () => {
    expect(homeJsonLd()).toEqual({
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Organization',
          '@id': `${SITE_URL}/#organization`,
          name: 'Roomier',
          url: `${SITE_URL}/`,
          logo: `${SITE_URL}/icon-192.png`,
          email: SUPPORT_EMAIL,
        },
        {
          '@type': 'WebSite',
          '@id': `${SITE_URL}/#website`,
          name: 'Roomier',
          url: `${SITE_URL}/`,
          publisher: { '@id': `${SITE_URL}/#organization` },
        },
      ],
    });
  });
});

describe('INDEXNOW_KEY', () => {
  it('is served as a text file at the site root, holding the key itself', () => {
    expect(INDEXNOW_KEY).toMatch(/^[a-f0-9]{32}$/);
    expect(readFileSync(`public/${INDEXNOW_KEY}.txt`, 'utf8').trim()).toBe(INDEXNOW_KEY);
  });
});
