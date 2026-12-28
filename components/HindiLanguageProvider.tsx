'use client';

import React from 'react';
import hindiMessages from '@/data/i18n/hi.json';
import { LanguageProvider } from '@/components/LanguageContext';

/** The Hindi pages' provider. In its own file so only /hi pages download the Hindi texts. */
export default function HindiLanguageProvider({ children }: { children: React.ReactNode }) {
  return (
    <LanguageProvider urlLocale="hi" messages={hindiMessages}>
      {children}
    </LanguageProvider>
  );
}
