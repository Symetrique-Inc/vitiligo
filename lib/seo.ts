import type { Metadata } from 'next';
import { lang } from 'next/root-params';
import { OG_LOCALE, DEFAULT_LOCALE, isUrlLocale, type UrlLocale } from '@/lib/i18n';
import { translateStatic } from '@/lib/i18nServer';

export { SITE_URL, SITE_NAME, DEFAULT_OG_IMAGE } from '@/lib/site';
import { SITE_NAME, DEFAULT_OG_IMAGE } from '@/lib/site';
import { localizedUrl, languageAlternates } from '@/lib/i18nUrls';
import { isIndexable } from '@/lib/routes';

interface PageMetadataInput {
  /** Page title without the " | OneVitiligo" suffix (added here unless the title already names the brand). */
  title: string;
  description: string;
  /** Route path, e.g. '/faqs'. Use '/' for the home page. */
  path: string;
  /** Optional share image; defaults to the site-wide hero image. */
  image?: { url: string; width?: number; height?: number; alt: string };
}

/** URL language of the page being rendered (from the app/[lang] segment). */
export async function currentLocale(): Promise<UrlLocale> {
  const raw = await lang();
  return isUrlLocale(raw) ? raw : DEFAULT_LOCALE;
}

/**
 * Builds complete per-page metadata in the language of the page being rendered.
 *
 * Next.js merges metadata shallowly: a page that sets `openGraph` or `twitter`
 * replaces the root layout's object entirely. This helper always emits the full
 * set (canonical, hreflang alternates, Open Graph with image/siteName/locale, Twitter
 * card) so no page loses its share image or inherits the home page's Twitter text.
 * Title and description are translated from the static translation file when a
 * translation exists, otherwise they stay in English.
 */
export async function pageMetadata({ title, description, path, image = DEFAULT_OG_IMAGE }: PageMetadataInput): Promise<Metadata> {
  const locale = await currentLocale();
  // A copy not open for indexing yet (untranslated or awaiting review) points search engines at the
  // English page and stays out of the index.
  const translated = isIndexable(path, locale);
  const url = localizedUrl(path, translated ? locale : DEFAULT_LOCALE);
  const localTitle = translateStatic(title, locale);
  const localDescription = translateStatic(description, locale);
  const socialTitle = localTitle.includes(SITE_NAME) ? localTitle : `${localTitle} | ${SITE_NAME}`;

  return {
    // `absolute` because the root layout's "%s | OneVitiligo" template does not
    // reach pages nested two levels deep (e.g. /understand-vitiligo/biology).
    title: { absolute: socialTitle },
    description: localDescription,
    alternates: { canonical: url, languages: languageAlternates(path) },
    ...(translated ? {} : { robots: { index: false, follow: true } }),
    openGraph: {
      title: socialTitle,
      description: localDescription,
      url,
      siteName: SITE_NAME,
      locale: OG_LOCALE[locale],
      type: 'website',
      images: [image],
    },
    twitter: {
      card: 'summary_large_image',
      title: socialTitle,
      description: localDescription,
      images: [image.url],
    },
  };
}
