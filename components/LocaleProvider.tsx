'use client';

import React from 'react';
import dynamic from 'next/dynamic';
import type { UrlLocale } from '@/lib/i18n';
import { LanguageProvider } from '@/components/LanguageContext';

const HindiLanguageProvider = dynamic(() => import('./HindiLanguageProvider'));

/** Picks the language provider for the URL, so each visitor downloads only the texts they need. */
export function LocaleProvider({ urlLocale, children }: { urlLocale: UrlLocale; children: React.ReactNode }) {
  if (urlLocale === 'hi') return <HindiLanguageProvider>{children}</HindiLanguageProvider>;
  return <LanguageProvider urlLocale={urlLocale}>{children}</LanguageProvider>;
}
