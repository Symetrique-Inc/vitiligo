import pageDatesFile from '@/data/page-dates.json';
import { DEFAULT_OG_IMAGE, SITE_URL } from '@/lib/site';
import { localizedUrl } from '@/lib/i18nUrls';
import type { UrlLocale } from '@/lib/i18n';
import { translateStatic } from '@/lib/i18nServer';
import { ROUTES, type SiteRoute } from '@/lib/routes';

/**
 * Per-page structured data, built at build time:
 * - BreadcrumbList for every public page
 * - MedicalWebPage for health guides (reviewedBy/lastReviewed only when a confirmed review exists)
 * - Article for dated news pages
 * Dates come from data/page-dates.json, which changes only when a page's content does (see
 * scripts/update-page-dates.mjs). A page missing there gets no date: better none than a wrong one.
 */

const ORG_ID = `${SITE_URL}/#organization`;
const WEBSITE_ID = `${SITE_URL}/#website`;
const CONDITION_ID = `${SITE_URL}/#condition`;


/** Date of the page's last content change, and of its first publication (YYYY-MM-DD). */
export function pageDates(path: string): { modified?: string; published?: string } {
  const entry = (pageDatesFile as Record<string, { modified: string; published: string }>)[path];
  return entry ? { modified: entry.modified, published: entry.published } : {};
}

function trail(route: SiteRoute): SiteRoute[] {
  const chain: SiteRoute[] = [route];
  let current = route;
  while (current.path !== '/') {
    const parent = ROUTES.find((r) => r.path === (current.parent ?? '/'));
    if (!parent || chain.includes(parent)) break;
    chain.unshift(parent);
    current = parent;
  }
  return chain;
}

function breadcrumb(route: SiteRoute, locale: UrlLocale) {
  return {
    '@type': 'BreadcrumbList',
    '@id': `${localizedUrl(route.path, locale)}#breadcrumb`,
    itemListElement: trail(route).map((r, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: translateStatic(r.label, locale),
      item: localizedUrl(r.path, locale),
    })),
  };
}

function guidePage(route: SiteRoute, locale: UrlLocale, modified?: string) {
  const url = localizedUrl(route.path, locale);
  return {
    '@type': 'MedicalWebPage',
    '@id': `${url}#webpage`,
    url,
    name: translateStatic(route.title, locale),
    inLanguage: locale,
    isPartOf: { '@id': WEBSITE_ID },
    publisher: { '@id': ORG_ID },
    about: { '@id': CONDITION_ID },
    breadcrumb: { '@id': `${url}#breadcrumb` },
    ...(modified ? { dateModified: modified } : {}),
    ...(route.review
      ? {
          lastReviewed: route.review.lastReviewed,
          reviewedBy: {
            '@type': 'Person',
            name: route.review.reviewerName,
            honorificSuffix: route.review.credentials,
            url: route.review.reviewerUrl,
          },
        }
      : {}),
  };
}

function article(route: SiteRoute, locale: UrlLocale, modified?: string, published?: string) {
  const url = localizedUrl(route.path, locale);
  return {
    '@type': 'Article',
    '@id': `${url}#article`,
    headline: translateStatic(route.title, locale),
    url,
    mainEntityOfPage: url,
    inLanguage: locale,
    image: [`${SITE_URL}${DEFAULT_OG_IMAGE.url}`],
    author: { '@id': ORG_ID },
    publisher: { '@id': ORG_ID },
    about: { '@id': CONDITION_ID },
    ...(published ? { datePublished: published } : {}),
    ...(modified ? { dateModified: modified } : {}),
  };
}

/** Structured data for one public page in one URL language, or null when the page has none (home). */
export function buildPageSchema(path: string, locale: UrlLocale = 'en'): object | null {
  const route = ROUTES.find((r) => r.path === path);
  if (!route) return null;
  const { modified, published } = pageDates(route.path);
  const graph: object[] = [];
  if (route.path !== '/') graph.push(breadcrumb(route, locale));
  if (route.kind === 'guide') graph.push(guidePage(route, locale, modified));
  if (route.kind === 'article') graph.push(article(route, locale, modified, published));
  return graph.length ? { '@context': 'https://schema.org', '@graph': graph } : null;
}

/** Last-modified date (ISO 8601) of a guide or article page, for the visible "Last updated" line. */
export function pageLastUpdated(path: string): string | undefined {
  const route = ROUTES.find((r) => r.path === path);
  if (!route || route.kind === 'page') return undefined;
  return pageDates(route.path).modified;
}

/** The recorded medical review of a page, or undefined when none has taken place. */
export function pageReview(path: string): SiteRoute['review'] {
  return ROUTES.find((r) => r.path === path)?.review;
}
