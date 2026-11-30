'use client';

import React from 'react';
import { Search, X, HelpCircle, Sparkles } from 'lucide-react';
import { useLanguage } from '@/components/LanguageContext';

interface FaqHeroProps {
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  onSelectSuggestion: (term: string) => void;
}

export const FaqHero: React.FC<FaqHeroProps> = ({
  searchQuery,
  setSearchQuery,
  onSelectSuggestion,
}) => {
  const { t } = useLanguage();

  const suggestions = [
    'Permanent cure',
    'Fish with milk or curd',
    'Why face heals faster than hands',
    'Phototherapy',
    'Ruxolitinib',
    'Stress trigger',
    'Safe for children',
    'Pregnancy safety',
  ];

  return (
    <section className="relative w-full bg-gradient-to-b from-[#F6F9FF] via-white to-[#EEF5FF] border-b border-[#DDE5F5]/70 overflow-hidden pt-8 pb-12 sm:pt-12 sm:pb-16 mb-8">
      {/* Decorative luminous ambient glow */}
      <div
        className="absolute top-0 right-10 w-96 h-96 bg-[#1D5FE0]/5 rounded-full blur-3xl pointer-events-none"
        aria-hidden="true"
      />
      <div
        className="absolute bottom-0 left-10 w-80 h-80 bg-[#7C5CE0]/5 rounded-full blur-3xl pointer-events-none"
        aria-hidden="true"
      />

      <div className="relative z-10 max-w-[1140px] mx-auto px-4 sm:px-6 lg:px-8 text-center">
        {/* Pill Label */}
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#EAF2FF] border border-[#D5E2FA] text-[#1D5FE0] text-xs font-bold tracking-wider uppercase mb-4 shadow-2xs">
          <HelpCircle className="w-3.5 h-3.5 text-[#1D5FE0]" />
          <span>{t('Patient FAQ & Clinical Education Centre')}</span>
        </div>

        {/* Editorial Heading */}
        <h1 className="font-serif font-bold text-3xl sm:text-4xl md:text-5xl lg:text-[52px] leading-[1.15] text-[#0B1F6B] tracking-tight max-w-3xl mx-auto mb-4">
          {t('Your Questions Deserve Clear Answers.')}
        </h1>

        {/* Supporting Text */}
        <p className="text-[#1E2A4A] text-base sm:text-lg leading-relaxed max-w-2xl mx-auto mb-8 font-normal">
          {t(
            'Understanding vitiligo can bring many questions. Explore clear, compassionate and evidence-informed answers to help you understand your condition and make informed decisions.',
          )}
        </p>

        {/* Search Bar */}
        <div className="max-w-2xl mx-auto relative mb-6">
          <div className="relative flex items-center shadow-md hover:shadow-lg focus-within:shadow-lg transition-shadow rounded-2xl bg-white border-2 border-[#DDE5F5] focus-within:border-[#1D5FE0] overflow-hidden">
            <div className="pl-4 pr-2 text-[#1D5FE0] shrink-0" aria-hidden="true">
              <Search className="w-5 h-5" />
            </div>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t('Search your question about vitiligo...')}
              aria-label={t('Search vitiligo questions')}
              className="w-full py-4 pr-10 text-sm sm:text-base text-[#1E2A4A] placeholder:text-[#8C98B2] focus:outline-none bg-transparent"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label={t('Clear search query')}
                className="pr-4 text-[#8C98B2] hover:text-[#0B1F6B] transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            )}
          </div>
        </div>

        {/* Popular Suggestions */}
        <div className="flex flex-wrap items-center justify-center gap-2 max-w-3xl mx-auto text-xs text-[#5B6785]">
          <span className="font-semibold text-[#0B1F6B] flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5 text-[#F2884B]" />
            {t('Popular searches:')}
          </span>
          {suggestions.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => onSelectSuggestion(item)}
              className="px-3 py-1 rounded-full bg-white hover:bg-[#EAF2FF] text-[#1E2A4A] hover:text-[#1D5FE0] border border-[#DDE5F5] hover:border-[#1D5FE0]/40 transition-all cursor-pointer font-medium text-[11.5px]"
            >
              {t(item)}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
};
