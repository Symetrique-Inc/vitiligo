import { SITE_URL } from '@/lib/site';
import { DEFAULT_LOCALE, URL_LOCALES, localizeHref, type UrlLocale } from '@/lib/i18n';
import { isIndexable } from '@/lib/routes';

/** Absolute URL of a path in the given language: ('/faqs', 'hi') -> https://www.onevitiligo.com/hi/faqs */
export function localizedUrl(path: string, locale: UrlLocale): string {
  const local = localizeHref(path, locale);
  return local === '/' ? SITE_URL : `${SITE_URL}${local}`;
}

/** hreflang alternates for a path: every fully translated URL language plus x-default (English). */
export function languageAlternates(path: string): Record<string, string> {
  const languages: Record<string, string> = {};
  for (const l of URL_LOCALES) if (isIndexable(path, l)) languages[l] = localizedUrl(path, l);
  languages['x-default'] = localizedUrl(path, DEFAULT_LOCALE);
  return languages;
}
