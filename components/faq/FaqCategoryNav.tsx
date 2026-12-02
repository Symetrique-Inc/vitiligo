'use client';

import React from 'react';
import {
  Search,
  BookOpen,
  Pill,
  Activity,
  Layers,
  ShieldCheck,
  RotateCcw,
  Heart,
  Baby,
  LayoutGrid,
} from 'lucide-react';
import { FaqCategory, FAQ_CATEGORIES } from '@/data/faqData';
import { useLanguage } from '@/components/LanguageContext';

interface FaqCategoryNavProps {
  activeCategory: string | null;
  onSelectCategory: (categoryId: string | null) => void;
  categoryCounts: Record<string, number>;
  totalCount: number;
}

const ICON_MAP = {
  Search,
  BookOpen,
  Pill,
  Activity,
  Layers,
  ShieldCheck,
  RotateCcw,
  Heart,
  Baby,
};

export const FaqCategoryNav: React.FC<FaqCategoryNavProps> = ({
  activeCategory,
  onSelectCategory,
  categoryCounts,
  totalCount,
}) => {
  const { t } = useLanguage();

  return (
    <section className="mb-10" aria-label="FAQ Categories">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold font-serif text-[#0B1F6B]">
            {t('Explore by Category')}
          </h2>
          <p className="text-xs sm:text-sm text-[#5B6785] mt-0.5">
            {t('Select a stage or topic to quickly filter common questions and answers.')}
          </p>
        </div>

        {/* View All Button */}
        <button
          type="button"
          onClick={() => onSelectCategory(null)}
          className={`shrink-0 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all border ${
            activeCategory === null
              ? 'bg-[#0B1F6B] text-white border-[#0B1F6B] shadow-xs'
              : 'bg-white text-[#5B6785] border-[#DDE5F5] hover:text-[#0B1F6B] hover:border-[#1D5FE0]'
          }`}
        >
          <LayoutGrid className="w-3.5 h-3.5" />
          <span>{t('All Questions')}</span>
          <span className="ml-1 px-1.5 py-0.2 rounded-full text-[10px] bg-white/20 text-inherit font-bold">
            {totalCount}
          </span>
        </button>
      </div>

      {/* Grid of Categories */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-4">
        {FAQ_CATEGORIES.map((cat: FaqCategory) => {
          const Icon = ICON_MAP[cat.iconName] || BookOpen;
          const isSelected = activeCategory === cat.id;
          const count = categoryCounts[cat.id] || 0;

          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => onSelectCategory(isSelected ? null : cat.id)}
              className={`text-left p-4 rounded-2xl border transition-all duration-200 relative flex flex-col justify-between group cursor-pointer ${
                isSelected
                  ? 'bg-gradient-to-br from-[#EAF2FF] to-white border-[#1D5FE0] shadow-md ring-2 ring-[#1D5FE0]/20'
                  : 'bg-white hover:bg-[#F9FBFF] border-[#DDE5F5] hover:border-[#1D5FE0]/50 shadow-2xs hover:shadow-xs'
              }`}
            >
              <div>
                <div className="flex items-start justify-between mb-3">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center transition-colors ${
                      isSelected
                        ? 'bg-[#1D5FE0] text-white shadow-xs'
                        : 'bg-[#EAF2FF] text-[#1D5FE0] group-hover:bg-[#1D5FE0] group-hover:text-white'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <span
                    className={`text-[11px] font-bold px-2 py-0.5 rounded-full transition-colors ${
                      isSelected
                        ? 'bg-[#1D5FE0] text-white'
                        : 'bg-[#F0F4FA] text-[#5B6785] group-hover:bg-[#EAF2FF] group-hover:text-[#1D5FE0]'
                    }`}
                  >
                    {count} {t('Q&A')}
                  </span>
                </div>

                <h3 className="font-bold text-sm sm:text-base text-[#0B1F6B] group-hover:text-[#1D5FE0] transition-colors leading-snug">
                  {t(cat.title)}
                </h3>
                <p className="text-xs text-[#5B6785] mt-1.5 line-clamp-2 leading-relaxed">
                  {t(cat.shortDescription)}
                </p>
              </div>

              <div className="mt-3 pt-2.5 border-t border-[#EDF2FA] flex items-center justify-between text-[11px] font-semibold text-[#1D5FE0]">
                <span>{isSelected ? t('Active Filter') : t('Explore Category')}</span>
                <span className="group-hover:translate-x-0.5 transition-transform">→</span>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
};
