import { execFileSync } from 'child_process';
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
 * Dates come from git, so they change only when the page's content does. Without git
 * history the date is left out: Google prefers no date over a wrong one.
 */

const ORG_ID = `${SITE_URL}/#organization`;
const WEBSITE_ID = `${SITE_URL}/#website`;
const CONDITION_ID = `${SITE_URL}/#condition`;


function git(args: string[]): string {
  try {
    return execFileSync('git', args, { cwd: process.cwd(), stdio: ['ignore', 'pipe', 'ignore'], timeout: 5000 })
      .toString()
      .trim();
  } catch {
    return '';
  }
}

const dateCache = new Map<string, { modified?: string; published?: string }>();

/** Date of the latest commit touching the page's sources (ISO 8601), and of the first one. */
export function pageDates(sources: string[]): { modified?: string; published?: string } {
  const key = sources.join('|');
  const cached = dateCache.get(key);
  if (cached) return cached;
  // Pages moved into app/[lang]/ in December 2026; include the old paths so their history counts.
  // ':(literal)' because git would otherwise read "[lang]" as a wildcard.
  const specs = sources.flatMap((src) =>
    src.startsWith('app/[lang]/') ? [`:(literal)${src}`, `:(literal)app/${src.slice('app/[lang]/'.length)}`] : [`:(literal)${src}`],
  );
  const modified = git(['log', '-1', '--format=%cI', '--', ...specs]) || undefined;
  const published = git(['log', '--diff-filter=A', '--format=%cI', '--', ...specs]).split('\n').filter(Boolean).pop();
  const dates = { modified, published };
  dateCache.set(key, dates);
  return dates;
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
          reviewedBy: { '@type': 'Person', name: route.review.reviewerName, url: route.review.reviewerUrl },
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
  const { modified, published } = pageDates(route.sources);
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
  return pageDates(route.sources).modified;
}
