import { MetadataRoute } from 'next';
import { ROUTES, isIndexable } from '@/lib/routes';
import { pageDates } from '@/lib/pageSchema';
import { URL_LOCALES } from '@/lib/i18n';
import { localizedUrl, languageAlternates } from '@/lib/i18nUrls';

// Public pages are listed in lib/routes.ts; dates come from data/page-dates.json (see lib/pageSchema.ts).
// Every page is listed once per URL language, each entry naming its translations (hreflang).

export default function sitemap(): MetadataRoute.Sitemap {
  return ROUTES.flatMap(({ path }) => {
    const { modified } = pageDates(path);
    const lastModified = modified ? new Date(modified) : undefined;
    const languages = languageAlternates(path);
    return URL_LOCALES.filter((locale) => isIndexable(path, locale)).map((locale) => ({
      url: localizedUrl(path, locale),
      ...(lastModified ? { lastModified } : {}),
      alternates: { languages },
    }));
  });
}
