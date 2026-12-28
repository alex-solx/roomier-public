// Site-wide facts: one home for each. Pages import from here, never retype.

export const SITE_NAME = 'Roomier';
export const SITE_URL = 'https://getroomier.com';
export const SUPPORT_EMAIL = 'support@getroomier.com';

/** The home page's `<title>`: the name, then what people search for. */
export const HOME_TITLE = `${SITE_NAME}: free up space on your iPhone`;

/** The link-preview image pages share by default. Bump `?v=` when the file is replaced. */
export const OG_IMAGE = {
  src: '/images/og.png?v=20261227',
  width: 1200,
  height: 630,
  alt: 'The Roomier app icon beside the words: Roomier, free up space on your iPhone.',
} as const;

/** IndexNow ownership key: public by design, and served from `public/<key>.txt`. */
export const INDEXNOW_KEY = '11d3b3eaed77ffb15773624769ca43df';

/** Traceata, our private travel journal for iPhone, featured on the home page. */
export const TRACEATA = {
  name: 'Traceata',
  site: 'https://traceata.com/',
  appStoreUrl: 'https://apps.apple.com/app/id6839419490',
} as const;

/** InvoicesCraft, our free invoice, quote and PDF tools site, featured on the home page. */
export const INVOICESCRAFT = {
  name: 'InvoicesCraft',
  site: 'https://invoicescraft.com/',
} as const;

/** A published page other than home and 404: `id` is its slug, `nav` and `footer` its link labels. */
export type SitePage = { id: string; href: string; nav: string; footer: string };

/**
 * Every published page except home and 404, in nav and footer order. Each entry is a page in `src/pages/` and is
 * covered by the smoke suite.
 */
export const PAGES: readonly SitePage[] = [{ id: 'privacy', href: '/privacy/', nav: 'Privacy', footer: 'Privacy' }];

/** The page with this id; throws at build time if it isn't in `pages` (a programmer error). */
export function pageById(id: string, pages: readonly SitePage[] = PAGES): SitePage {
  const page = pages.find((p) => p.id === id);
  if (!page) throw new Error(`No page with id "${id}" in PAGES (src/site.ts).`);
  return page;
}

/** `<title>` for a page: its own title, then the site name; the home page has its own. */
export function pageTitle(title?: string): string {
  return title ? `${title} | ${SITE_NAME}` : HOME_TITLE;
}

/** Structured data for the home page: who publishes the site and what it is called. */
export function homeJsonLd(): Record<string, unknown> {
  const home = `${SITE_URL}/`;
  const publisher = `${SITE_URL}/#organization`;
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': publisher,
        name: SITE_NAME,
        url: home,
        logo: `${SITE_URL}/icon-192.png`,
        email: SUPPORT_EMAIL,
      },
      {
        '@type': 'WebSite',
        '@id': `${SITE_URL}/#website`,
        name: SITE_NAME,
        url: home,
        publisher: { '@id': publisher },
      },
    ],
  };
}
