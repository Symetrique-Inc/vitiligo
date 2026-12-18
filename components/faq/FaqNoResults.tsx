'use client';

import React from 'react';
import Link from '@/components/LocaleLink';
import { SearchX, RotateCcw, MessageSquare, BookOpen } from 'lucide-react';
import { useLanguage } from '@/components/LanguageContext';

interface FaqNoResultsProps {
  searchQuery: string;
  onClear: () => void;
  onSelectCategory: (id: string) => void;
}

export const FaqNoResults: React.FC<FaqNoResultsProps> = ({
  searchQuery,
  onClear,
  onSelectCategory,
}) => {
  const { t } = useLanguage();

  return (
    <div className="bg-white rounded-3xl border border-[#DDE5F5] p-8 sm:p-12 text-center max-w-2xl mx-auto my-10 shadow-xs">
      <div className="w-16 h-16 rounded-2xl bg-[#EAF2FF] text-[#1D5FE0] flex items-center justify-center mx-auto mb-4">
        <SearchX className="w-8 h-8" />
      </div>

      <h2 className="text-2xl font-bold font-serif text-[#0B1F6B] mb-2">
        {t("We couldn't find an answer to that question.")}
      </h2>
      <p className="text-sm text-[#5B6785] leading-relaxed mb-6 max-w-md mx-auto">
        {t('No direct results found for')} <span className="font-semibold text-[#0B1F6B]">"{searchQuery}"</span>.{' '}
        {t('Try searching with general keywords like "treatment", "phototherapy", or "food".')}
      </p>

      {/* Action Buttons */}
      <div className="flex flex-wrap items-center justify-center gap-3 mb-8">
        <button
          type="button"
          onClick={onClear}
          className="inline-flex items-center space-x-2 px-5 py-2.5 rounded-full text-xs font-semibold bg-[#0B1F6B] text-white hover:bg-[#1D5FE0] transition-colors shadow-xs"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>{t('Clear search and show all')}</span>
        </button>

        <Link
          href="/contact"
          className="inline-flex items-center space-x-2 px-5 py-2.5 rounded-full text-xs font-semibold bg-white text-[#1D5FE0] border border-[#DDE5F5] hover:bg-[#EAF2FF] transition-colors"
        >
          <MessageSquare className="w-3.5 h-3.5" />
          <span>{t('Ask our team')}</span>
        </Link>
      </div>

      {/* Suggested Popular Categories */}
      <div className="pt-6 border-t border-[#EDF2FA]">
        <span className="text-xs font-semibold text-[#5B6785] block mb-3">
          {t('Or explore these suggested topics:')}
        </span>
        <div className="flex flex-wrap justify-center gap-2">
          <button
            type="button"
            onClick={() => {
              onClear();
              onSelectCategory('treatment');
            }}
            className="px-3 py-1 rounded-full text-xs bg-[#EAF2FF] text-[#1D5FE0] hover:bg-[#1D5FE0] hover:text-white transition-all font-medium"
          >
            {t('Treatment & Medication')}
          </button>
          <button
            type="button"
            onClick={() => {
              onClear();
              onSelectCategory('understanding');
            }}
            className="px-3 py-1 rounded-full text-xs bg-[#EFEAFF] text-[#7C5CE0] hover:bg-[#7C5CE0] hover:text-white transition-all font-medium"
          >
            {t('Understanding Vitiligo')}
          </button>
          <button
            type="button"
            onClick={() => {
              onClear();
              onSelectCategory('everyday');
            }}
            className="px-3 py-1 rounded-full text-xs bg-[#E3F6EF] text-[#1FA37A] hover:bg-[#1FA37A] hover:text-white transition-all font-medium"
          >
            {t('Everyday Life with Vitiligo')}
          </button>
          <button
            type="button"
            onClick={() => {
              onClear();
              onSelectCategory('parents-pregnancy');
            }}
            className="px-3 py-1 rounded-full text-xs bg-[#FFEDE3] text-[#D95B16] hover:bg-[#F2884B] hover:text-white transition-all font-medium"
          >
            {t('Parents & Pregnancy')}
          </button>
        </div>
      </div>
    </div>
  );
};
