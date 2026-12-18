'use client';

import React from 'react';
import { Search, X, HelpCircle, Sparkles, ArrowDown } from 'lucide-react';
import { useLanguage } from '@/components/LanguageContext';

interface FaqHeroProps {
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  onSelectSuggestion: (term: string) => void;
  onSearchSubmit: () => void;
  resultCount: number;
  onJumpToResults: () => void;
}

export const FaqHero: React.FC<FaqHeroProps> = ({
  searchQuery,
  setSearchQuery,
  onSelectSuggestion,
  onSearchSubmit,
  resultCount,
  onJumpToResults,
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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearchSubmit();
  };

  const normalizedCurrent = searchQuery.trim().toLowerCase();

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
        <h1 className="font-sans text-base sm:text-lg font-bold text-[#1D5FE0] tracking-tight mb-2">
          {t('Vitiligo FAQs: treatment, diet, children and pregnancy')}
        </h1>
        <p className="font-serif font-bold text-3xl sm:text-4xl md:text-5xl lg:text-[52px] leading-[1.15] text-[#0B1F6B] tracking-tight max-w-3xl mx-auto mb-4">
          {t('Your Questions Deserve Clear Answers.')}
        </p>

        {/* Supporting Text */}
        <p className="text-[#1E2A4A] text-base sm:text-lg leading-relaxed max-w-2xl mx-auto mb-8 font-normal">
          {t(
            'Understanding vitiligo can bring many questions. Explore clear, compassionate and evidence-informed answers to help you understand your condition and make informed decisions.',
          )}
        </p>

        {/* Search Bar */}
        <form onSubmit={handleSubmit} role="search" className="max-w-2xl mx-auto relative mb-6">
          <div className="relative flex items-center shadow-md hover:shadow-lg focus-within:shadow-lg transition-shadow rounded-2xl bg-white border-2 border-[#DDE5F5] focus-within:border-[#1D5FE0] overflow-hidden">
            <div className="pl-4 pr-2 text-[#1D5FE0] shrink-0" aria-hidden="true">
              <Search className="w-5 h-5" />
            </div>
            <input
              type="text"
              enterKeyHint="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t('Search your question about vitiligo...')}
              aria-label={t('Search vitiligo questions')}
              className="w-full py-3.5 sm:py-4 pr-2 text-sm sm:text-base text-[#1E2A4A] placeholder:text-[#8C98B2] focus:outline-none bg-transparent"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label={t('Clear search query')}
                className="p-2 text-[#8C98B2] hover:text-[#0B1F6B] transition-colors cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            )}
            <button
              type="submit"
              aria-label={t('Search')}
              className="mr-1.5 my-1.5 px-4 py-2 sm:py-2.5 rounded-xl bg-[#0B1F6B] hover:bg-[#1D5FE0] text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer shrink-0 shadow-2xs"
            >
              {t('Search')}
            </button>
          </div>
        </form>

        {/* Popular Suggestions */}
        <div className="flex flex-wrap items-center justify-center gap-2 max-w-3xl mx-auto text-xs text-[#5B6785]">
          <span className="font-semibold text-[#0B1F6B] flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5 text-[#F2884B]" />
            {t('Popular searches:')}
          </span>
          {suggestions.map((item) => {
            const localizedLabel = t(item);
            const isActive =
              normalizedCurrent !== '' &&
              (normalizedCurrent === item.toLowerCase() ||
                normalizedCurrent === localizedLabel.toLowerCase());

            return (
              <button
                key={item}
                type="button"
                onClick={() => onSelectSuggestion(localizedLabel)}
                aria-pressed={isActive}
                className={`px-3 py-1 rounded-full border transition-all cursor-pointer font-medium text-[11.5px] ${
                  isActive
                    ? 'bg-[#1D5FE0] text-white border-[#1D5FE0] shadow-xs'
                    : 'bg-white hover:bg-[#EAF2FF] text-[#1E2A4A] hover:text-[#1D5FE0] border-[#DDE5F5] hover:border-[#1D5FE0]/40'
                }`}
              >
                {localizedLabel}
              </button>
            );
          })}
        </div>

        {/* Live Search Match Status Bar */}
        {normalizedCurrent && (
          <div className="mt-5 flex justify-center">
            <button
              type="button"
              onClick={onJumpToResults}
              className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white hover:bg-[#EAF2FF] border border-[#DDE5F5] hover:border-[#1D5FE0]/40 text-xs font-semibold text-[#0B1F6B] shadow-2xs transition-all cursor-pointer"
            >
              <span>
                {resultCount > 0 ? (
                  <>
                    {t('Showing')} <strong className="text-[#1D5FE0]">{resultCount}</strong>{' '}
                    {resultCount === 1 ? t('matching result') : t('matching results')}
                  </>
                ) : (
                  <span className="text-[#5B6785]">{t('No matching results found')}</span>
                )}
              </span>
              <ArrowDown className="w-3.5 h-3.5 text-[#1D5FE0]" />
            </button>
          </div>
        )}
      </div>
    </section>
  );
};
