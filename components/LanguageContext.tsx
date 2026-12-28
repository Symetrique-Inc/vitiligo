'use client';

import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { DEFAULT_LOCALE, isUrlLocale, localizeHref, stripLocale, type UrlLocale } from '@/lib/i18n';
import englishMessages from '@/data/i18n/en.json';
import legacyTranslationsData from '@/data/translations.json';

export type Locale = 'en' | 'hi' | 'mr' | 'bn' | 'ta' | 'te' | 'kn';

export const SUPPORTED_LOCALES: { code: Locale; label: string; native: string; script: string }[] = [
  { code: 'en', label: 'English',   native: 'English',  script: 'Latin' },
  { code: 'hi', label: 'Hindi',     native: 'हिन्दी',     script: 'Devanagari' },
  { code: 'mr', label: 'Marathi',   native: 'मराठी',    script: 'Devanagari' },
  { code: 'bn', label: 'Bengali',   native: 'বাংলা',    script: 'Bengali' },
  { code: 'ta', label: 'Tamil',     native: 'தமிழ்',    script: 'Tamil' },
  { code: 'te', label: 'Telugu',    native: 'తెలుగు',   script: 'Telugu' },
  { code: 'kn', label: 'Kannada',   native: 'ಕನ್ನಡ',   script: 'Kannada' },
];

/** One language's texts: by block ID (vth) and by English text (text). Made by scripts/split-translations.mjs. */
interface Messages {
  vth: Record<string, string>;
  text: Record<string, string>;
}

const ENGLISH: Messages = englishMessages;

/** Languages chosen in the browser: downloaded only when someone picks them. */
const LOAD_MESSAGES: Partial<Record<Locale, () => Promise<{ default: Messages }>>> = {
  mr: () => import('@/data/i18n/mr.json'),
  bn: () => import('@/data/i18n/bn.json'),
  ta: () => import('@/data/i18n/ta.json'),
  te: () => import('@/data/i18n/te.json'),
  kn: () => import('@/data/i18n/kn.json'),
};

type LegacyTranslations = typeof legacyTranslationsData.en;

export type TranslateFunction = {
  (textOrId: string, fallback?: string): string;
} & LegacyTranslations;

interface LanguageContextType {
  locale: Locale;
  /** Language of the current URL: 'hi' on /hi/... pages, otherwise 'en'. Links use it to stay in that language. */
  urlLocale: UrlLocale;
  setLocale: (l: Locale) => void;
  /** Look up a translation by VTH block ID; falls back to English */
  tById: (id: string, fallback?: string) => string;
  /** Smart translate: accepts English text string OR block ID; falls back to English */
  t: TranslateFunction;
  /** Whether the user is viewing draft/unpublished translations in preview mode */
  previewMode: boolean;
  setPreviewMode: (enabled: boolean) => void;
  /** Force refetch latest translations from CMS */
  refreshTranslations: () => Promise<void>;
  isLoading: boolean;
}

const defaultTranslate = ((textOrId: string, fallback?: string) => fallback ?? textOrId) as TranslateFunction;
Object.assign(defaultTranslate, legacyTranslationsData.en);

const LanguageContext = createContext<LanguageContextType>({
  locale: 'en',
  urlLocale: 'en',
  setLocale: () => {},
  tById: (id: string, fallback?: string) => fallback ?? id,
  t: defaultTranslate,
  previewMode: false,
  setPreviewMode: () => {},
  refreshTranslations: async () => {},
  isLoading: false,
});

export const LanguageProvider: React.FC<{
  children: React.ReactNode;
  urlLocale?: UrlLocale;
  /** Texts of the URL's language, so the page is translated from the first render. */
  messages?: Messages;
}> = ({ children, urlLocale = DEFAULT_LOCALE, messages: urlMessages = ENGLISH }) => {
  // Languages with their own URL (/hi/...) come from the URL, so the server renders them translated.
  // Other languages are chosen in the browser and translated after load on the English URLs.
  const [locale, setLocaleState] = useState<Locale>(urlLocale);
  const pathname = usePathname() || '/';
  const router = useRouter();
  const [previewMode, setPreviewModeState] = useState<boolean>(false);
  const [dynamicTranslations, setDynamicTranslations] = useState<Record<string, string>>({});
  const [dynamicVthMap, setDynamicVthMap] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [loaded, setLoaded] = useState<{ locale: Locale; messages: Messages } | null>(null);
  const messages = loaded?.locale === locale ? loaded.messages : urlMessages;

  useEffect(() => {
    let current = true;
    LOAD_MESSAGES[locale]?.()
      .then((file) => {
        if (current) setLoaded({ locale, messages: file.default });
      })
      .catch((e) => console.warn('Translations could not be loaded:', e));
    return () => {
      current = false;
    };
  }, [locale]);

  // Initialize from localStorage & URL params
  useEffect(() => {
    try {
      const saved = localStorage.getItem('onevitiligo_locale') as Locale | null;
      if (urlLocale === DEFAULT_LOCALE && saved && saved !== DEFAULT_LOCALE && SUPPORTED_LOCALES.some((l) => l.code === saved)) {
        if (isUrlLocale(saved)) {
          // A visitor who chose Hindi before: send them to the Hindi URL of this page.
          router.replace(localizeHref(`${window.location.pathname}${window.location.search}${window.location.hash}`, saved));
        } else {
          setLocaleState(saved);
          document.documentElement.lang = saved;
        }
      }

      // Check preview mode in URL or localStorage
      const params = new URLSearchParams(window.location.search);
      const isParamPreview = params.get('preview') === 'true';
      const isSavedPreview = localStorage.getItem('onevitiligo_preview_mode') === 'true';
      if (isParamPreview || isSavedPreview) {
        setPreviewModeState(true);
      }
    } catch {
      // localStorage unavailable in SSR
    }
    // Runs once per provider: the provider is keyed by URL language, and the router is stable.
  }, [urlLocale, router]);

  // Fetch latest published or draft translations from CMS database
  const fetchTranslations = useCallback(async (targetLocale: Locale, isPreview: boolean) => {
    if (targetLocale === 'en' && !isPreview) return;

    try {
      setIsLoading(true);
      const res = await fetch(`/api/translations?locale=${targetLocale}&preview=${isPreview}`);
      if (res.ok) {
        const data = await res.json();
        if (data.translations && typeof data.translations === 'object') {
          setDynamicTranslations((prev) => ({ ...prev, ...data.translations }));
        }
        if (data.vthMap && typeof data.vthMap === 'object') {
          setDynamicVthMap((prev) => ({ ...prev, ...data.vthMap }));
        }
      }
    } catch (e) {
      // Graceful fallback to static files if fetch fails
      console.warn('Using static translations fallback:', e);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTranslations(locale, previewMode);
  }, [locale, previewMode, fetchTranslations]);

  const setLocale = useCallback(
    (l: Locale) => {
      try {
        localStorage.setItem('onevitiligo_locale', l);
      } catch {
        /* ignore */
      }
      // Moving to or from a language with its own URL is a navigation, not an in-place swap.
      const target: UrlLocale = isUrlLocale(l) ? l : DEFAULT_LOCALE;
      if (target !== urlLocale) {
        const here = typeof window !== 'undefined' ? `${window.location.search}${window.location.hash}` : '';
        router.push(localizeHref(`${stripLocale(pathname)}${here}`, target));
        return;
      }
      setLocaleState(l);
      if (typeof document !== 'undefined') {
        document.documentElement.lang = l;
      }
    },
    [urlLocale, pathname, router]
  );

  const setPreviewMode = useCallback((enabled: boolean) => {
    setPreviewModeState(enabled);
    try {
      localStorage.setItem('onevitiligo_preview_mode', enabled ? 'true' : 'false');
    } catch {
      /* ignore */
    }
  }, []);

  const refreshTranslations = useCallback(async () => {
    await fetchTranslations(locale, previewMode);
  }, [locale, previewMode, fetchTranslations]);

  const tById = useCallback(
    (id: string, fallback?: string): string => {
      // 1. Dynamic CMS database translation takes first priority!
      if (dynamicVthMap[id]) {
        return dynamicVthMap[id];
      }

      // 2. The texts that ship with the site: this language, then English
      return messages.vth[id] || ENGLISH.vth[id] || fallback || id;
    },
    [messages, dynamicVthMap]
  );

  const tFn = useCallback(
    (textOrId: string, fallback?: string): string => {
      if (!textOrId) return fallback ?? '';

      // If it's a block ID (starts with VTH-)
      if (textOrId.startsWith('VTH-')) {
        return tById(textOrId, fallback);
      }

      if (locale === 'en' && !previewMode) {
        return fallback ?? textOrId;
      }

      // 1. Check dynamic CMS database translations
      if (dynamicTranslations[textOrId]) {
        return dynamicTranslations[textOrId];
      }

      // 2. Check direct English match in static data
      if (messages.text[textOrId]) {
        return messages.text[textOrId];
      }

      // 3. Check normalized whitespace
      const normalized = textOrId.trim().replace(/\s+/g, ' ');
      if (dynamicTranslations[normalized]) {
        return dynamicTranslations[normalized];
      }
      if (messages.text[normalized]) {
        return messages.text[normalized];
      }

      // 4. Check with straight vs curly quote variants
      const straightQuotes = normalized.replace(/[\u2018\u2019]/g, "'").replace(/[\u201C\u201D]/g, '"');
      const curlyQuotes = normalized.replace(/'/g, '’');
      const quoteMatch =
        dynamicTranslations[straightQuotes] ||
        dynamicTranslations[curlyQuotes] ||
        messages.text[straightQuotes] ||
        messages.text[curlyQuotes];

      if (quoteMatch) {
        return quoteMatch;
      }

      return fallback ?? textOrId;
    },
    [locale, messages, previewMode, dynamicTranslations, tById]
  );

  const legacyT: LegacyTranslations =
    locale === 'hi' ? legacyTranslationsData.hi : legacyTranslationsData.en;

  const t = Object.assign(
    (textOrId: string, fallback?: string) => tFn(textOrId, fallback),
    legacyT
  ) as TranslateFunction;

  return (
    <LanguageContext.Provider
      value={{
        locale,
        urlLocale,
        setLocale,
        tById,
        t,
        previewMode,
        setPreviewMode,
        refreshTranslations,
        isLoading,
      }}
    >
      {previewMode && (
        <div className="bg-amber-500 text-white text-xs font-semibold px-4 py-1.5 flex items-center justify-between sticky top-0 z-[60] shadow-sm">
          <div className="flex items-center space-x-2">
            <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
            <span>Translation Preview Mode Active: Showing draft & unpublished translations.</span>
          </div>
          <button
            onClick={() => setPreviewMode(false)}
            className="text-[11px] underline hover:text-amber-100 transition-colors"
          >
            Exit Preview
          </button>
        </div>
      )}
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => useContext(LanguageContext);

/** Helper component for inline text translation */
export const T: React.FC<{ text: string; fallback?: string }> = ({ text, fallback }) => {
  const { t } = useLanguage();
  return <>{t(text, fallback)}</>;
};
