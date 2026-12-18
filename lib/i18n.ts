/**
 * Languages that have their own URLs (/hi/...). English stays unprefixed (/treatment-and-care).
 * Other languages in the switcher (Marathi, Tamil, ...) still translate in the browser on the
 * English URLs until they get their own URL prefix here.
 */
export const URL_LOCALES = ['en', 'hi'] as const;
export type UrlLocale = (typeof URL_LOCALES)[number];
export const DEFAULT_LOCALE: UrlLocale = 'en';

export const isUrlLocale = (value: string | undefined): value is UrlLocale =>
  value !== undefined && (URL_LOCALES as readonly string[]).includes(value);

/** Open Graph locale codes. */
export const OG_LOCALE: Record<UrlLocale, string> = { en: 'en_US', hi: 'hi_IN' };

/** Prefixed (non-default) locale of a browser path, e.g. '/hi/faqs' -> 'hi', '/faqs' -> 'en'. */
export function localeOfPath(pathname: string): UrlLocale {
  const first = pathname.split('/')[1] ?? '';
  return isUrlLocale(first) && first !== DEFAULT_LOCALE ? first : DEFAULT_LOCALE;
}

/** '/hi/faqs' -> '/faqs', '/hi' -> '/'. Paths without a locale prefix are returned unchanged. */
export function stripLocale(pathname: string): string {
  const locale = localeOfPath(pathname);
  if (locale === DEFAULT_LOCALE) return pathname || '/';
  const rest = pathname.slice(locale.length + 1);
  return rest === '' ? '/' : rest;
}

/** Paths that are never localized (APIs, admin, files in /public). */
function isUnlocalizedPath(path: string): boolean {
  return /^\/(api|admin|images|videos|_next)(\/|$)/.test(path) || /\.[a-z0-9]+$/i.test(path);
}

/**
 * Turns an internal href into the given locale's URL: ('/faqs#diet', 'hi') -> '/hi/faqs#diet',
 * ('/#start', 'hi') -> '/hi#start'. External links, hash-only links and unlocalized paths are unchanged.
 */
export function localizeHref(href: string, locale: UrlLocale): string {
  if (!href.startsWith('/') || href.startsWith('//')) return href;
  const match = href.match(/^([^?#]*)(.*)$/);
  const path = stripLocale(match?.[1] || '/');
  const suffix = match?.[2] ?? '';
  if (isUnlocalizedPath(path) || locale === DEFAULT_LOCALE) return `${path}${suffix}`;
  return `${path === '/' ? `/${locale}` : `/${locale}${path}`}${suffix}`;
}
