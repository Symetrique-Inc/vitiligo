'use client';

import { createContext, useContext } from 'react';
import { useLanguage } from '@/components/LanguageContext';

/** The current page's last-updated date, provided by the route's server layout. */
interface PageDate {
  iso: string;
  /** Date already formatted for the page language on the server. */
  shown: string;
}

const PageDateContext = createContext<PageDate | null>(null);

export function PageDateProvider({ value, children }: { value: PageDate | null; children: React.ReactNode }) {
  return <PageDateContext.Provider value={value}>{children}</PageDateContext.Provider>;
}

/** "Last updated: 18 December 2026", or nothing when the page has no date. */
export function LastUpdatedLine({ className }: { className?: string }) {
  const date = useContext(PageDateContext);
  const { t } = useLanguage();
  if (!date) return null;
  return (
    <span className={className}>
      {t('Last updated')}: <time dateTime={date.iso}>{date.shown}</time>
    </span>
  );
}
