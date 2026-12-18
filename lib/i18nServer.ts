import enTranslations from '@/data/en_translations.json';
import type { UrlLocale } from '@/lib/i18n';

const TABLE = enTranslations as Record<string, Record<string, string>>;

/**
 * Server-side lookup in the static translation file, for metadata and structured data
 * (the page text itself is translated by LanguageContext, which also renders on the server).
 * Falls back to the English text when no translation exists.
 */
export function translateStatic(text: string, locale: UrlLocale): string {
  if (locale === 'en' || !text) return text;
  const normalized = text.trim().replace(/\s+/g, ' ');
  return TABLE[text]?.[locale] || TABLE[normalized]?.[locale] || text;
}
