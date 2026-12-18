'use client';

import NextLink from 'next/link';
import type { ComponentProps } from 'react';
import { useLanguage } from '@/components/LanguageContext';
import { localizeHref } from '@/lib/i18n';

/**
 * Drop-in replacement for next/link that keeps visitors in the language of the page they are on:
 * on /hi/... pages, href="/faqs" becomes "/hi/faqs". External links and files are left alone.
 */
export default function Link({ href, ...props }: ComponentProps<typeof NextLink>) {
  const { urlLocale } = useLanguage();
  const localized = typeof href === 'string' ? localizeHref(href, urlLocale) : href;
  return <NextLink href={localized} {...props} />;
}
