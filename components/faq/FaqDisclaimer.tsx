'use client';

import React from 'react';
import Link from '@/components/LocaleLink';
import { ShieldAlert } from 'lucide-react';
import { useLanguage } from '@/components/LanguageContext';

export const FaqDisclaimer: React.FC = () => {
  const { t } = useLanguage();

  return (
    <aside
      className="p-4 sm:p-5 rounded-2xl bg-[#F8FAFD] border border-[#DDE5F5] text-xs text-[#5B6785] flex items-start space-x-3 mb-12 shadow-2xs"
      aria-label="Medical Disclaimer"
    >
      <ShieldAlert className="w-5 h-5 text-[#1D5FE0] shrink-0 mt-0.5" />
      <div className="leading-relaxed">
        <p>
          <strong className="text-[#0B1F6B] font-semibold">{t('Medical Disclaimer')}:</strong>{' '}
          {t(
            'The information provided here is for educational purposes only. It does not replace professional medical advice, diagnosis or treatment. Always consult a qualified dermatologist for individual medical decisions.',
          )}{' '}
          <Link
            href="/editorial-policy"
            className="text-[#1D5FE0] hover:text-[#0B1F6B] underline font-medium"
          >
            {t('Read our Editorial & Clinical Review Standards')}
          </Link>
          .
        </p>
      </div>
    </aside>
  );
};
