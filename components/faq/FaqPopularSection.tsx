'use client';

import React from 'react';
import { Sparkles, ArrowRight, HelpCircle } from 'lucide-react';
import { FaqItem } from '@/data/faqData';
import { useLanguage } from '@/components/LanguageContext';

interface FaqPopularSectionProps {
  popularItems: FaqItem[];
  onSelectQuestion: (questionId: string) => void;
}

export const FaqPopularSection: React.FC<FaqPopularSectionProps> = ({
  popularItems,
  onSelectQuestion,
}) => {
  const { t } = useLanguage();

  if (popularItems.length === 0) return null;

  return (
    <section className="mb-12 bg-white rounded-3xl border border-[#DDE5F5] p-5 sm:p-8 shadow-xs">
      <div className="flex items-center space-x-2.5 mb-2">
        <span className="w-8 h-8 rounded-lg bg-[#FFEDE3] text-[#F2884B] flex items-center justify-center">
          <Sparkles className="w-4 h-4" />
        </span>
        <h2 className="text-xl sm:text-2xl font-bold font-serif text-[#0B1F6B]">
          {t('Frequently Asked Questions')}
        </h2>
      </div>
      <p className="text-xs sm:text-sm text-[#5B6785] mb-6">
        {t('Quick answers to the eight most common questions patients and families ask our dermatologists.')}
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
        {popularItems.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => onSelectQuestion(item.id)}
            className="flex items-start justify-between p-4 rounded-xl bg-[#F8FAFD] hover:bg-[#EAF2FF] border border-[#E2EAF8] hover:border-[#1D5FE0]/40 transition-all text-left group cursor-pointer"
          >
            <div className="flex items-start space-x-3 pr-2">
              <span className="text-[#1D5FE0] mt-0.5 shrink-0 font-bold text-xs" aria-hidden="true">
                <HelpCircle className="w-4 h-4" />
              </span>
              <span className="text-sm font-semibold text-[#0B1F6B] group-hover:text-[#1D5FE0] transition-colors leading-snug">
                {t(item.question)}
              </span>
            </div>
            <ArrowRight className="w-4 h-4 text-[#8C98B2] group-hover:text-[#1D5FE0] group-hover:translate-x-0.5 transition-all shrink-0 mt-0.5" />
          </button>
        ))}
      </div>
    </section>
  );
};
