'use client';

import { createContext, useContext } from 'react';
import { useLanguage } from '@/components/LanguageContext';

/** A date plus its text, already formatted for the page language on the server. */
interface ShownDate {
  iso: string;
  shown: string;
}

/** The current page's dates and review, provided by the route's server layout. */
interface PageDates {
  updated: ShownDate | null;
  review: { name: string; credentials: string; url: string; date: ShownDate } | null;
}

const PageDateContext = createContext<PageDates | null>(null);

export function PageDateProvider({ value, children }: { value: PageDates; children: React.ReactNode }) {
  return <PageDateContext.Provider value={value}>{children}</PageDateContext.Provider>;
}

/** "Last updated: 18 December 2026", or nothing when the page has no date. */
export function LastUpdatedLine({ className }: { className?: string }) {
  const date = useContext(PageDateContext)?.updated;
  const { t } = useLanguage();
  if (!date) return null;
  return (
    <span className={className}>
      {t('Last updated')}: <time dateTime={date.iso}>{date.shown}</time>
    </span>
  );
}

/**
 * "Medically reviewed by Dr. Name, MD on 5 January 2027", or nothing. It appears only when
 * lib/routes.ts records a review of this page that a named clinician really carried out.
 */
export function ReviewedByLine({ className }: { className?: string }) {
  const review = useContext(PageDateContext)?.review;
  const { t } = useLanguage();
  if (!review) return null;
  return (
    <span className={className}>
      {t('Medically reviewed by')}{' '}
      <a href={review.url} className="font-semibold text-[#1D5FE0] hover:underline underline-offset-2">
        {review.name}, {review.credentials}
      </a>{' '}
      · <time dateTime={review.date.iso}>{review.date.shown}</time>
    </span>
  );
}
