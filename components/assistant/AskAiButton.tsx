'use client';

import Link from '@/components/LocaleLink';
import { usePathname } from 'next/navigation';
import { stripLocale } from '@/lib/i18n';
import { Sparkles } from 'lucide-react';
import { useLanguage } from '@/components/LanguageContext';

/** Floating round button, bottom-right on every public page, that opens the assistant. */
export function AskAiButton() {
  const pathname = stripLocale(usePathname() || '/');
  const { t } = useLanguage();

  if (pathname?.startsWith('/ask') || pathname?.startsWith('/admin')) return null;

  const label = t('Ask OneVitiligo AI');

  return (
    <Link
      href="/ask"
      aria-label={label}
      className="group fixed bottom-5 right-5 sm:bottom-7 sm:right-7 z-40 flex items-center rounded-full bg-[#0B1F6B] text-white shadow-[0_10px_30px_-8px_rgba(11,31,107,0.55)] hover:bg-[#1D5FE0] hover:shadow-[0_14px_34px_-8px_rgba(29,95,224,0.6)] focus:outline-none focus-visible:ring-4 focus-visible:ring-[#1D5FE0]/40 transition-[background-color,box-shadow] duration-300"
    >
      <span className="relative flex h-14 w-14 items-center justify-center">
        <span className="absolute inset-0 rounded-full bg-[#1D5FE0]/40 animate-ping [animation-duration:3s] motion-reduce:hidden" aria-hidden="true" />
        <Sparkles className="relative h-6 w-6" aria-hidden="true" />
      </span>
      {/* Label slides open on hover/keyboard focus (desktop only); collapsed it takes no space. */}
      <span className="hidden sm:block max-w-0 overflow-hidden opacity-0 whitespace-nowrap text-sm font-semibold transition-[max-width,opacity] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:max-w-[16rem] group-hover:opacity-100 group-focus-visible:max-w-[16rem] group-focus-visible:opacity-100 motion-reduce:transition-none">
        <span className="block pr-5">{label}</span>
      </span>
    </Link>
  );
}
