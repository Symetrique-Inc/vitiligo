'use client';

import React from 'react';
import Link from '@/components/LocaleLink';
import Image from 'next/image';
import { ArrowUp } from 'lucide-react';
import { useLanguage } from '@/components/LanguageContext';
import { resetConsent } from '@/lib/consent';

export const Footer: React.FC = () => {
  const { tById, t } = useLanguage();

  const scrollToTop = () => {
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <footer className="bg-white border-t border-[#DDE5F5] pt-14 pb-10 mt-16 relative overflow-hidden">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* 3 Columns Footer */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10 mb-12">
          {/* Column 1 — About */}
          <div className="space-y-4">
            <div className="flex items-center space-x-2.5">
              <Link href="/" className="inline-block" aria-label="OneVitiligo Home">
                <Image
                  src="/images/onevitiligo-logo.png"
                  alt={tById('VTH-00735', 'OneVitiligo - Every skin. Every story. One community.')}
                  width={180}
                  height={44}
                  className="h-10 w-auto object-contain"
                />
              </Link>
            </div>
            <h2 className="text-xs font-bold uppercase tracking-wider text-[#0B1F6B]">
              {tById('VTH-00006', 'About')}
            </h2>
            <p className="text-xs sm:text-sm text-[#5B6785] leading-relaxed">
              {tById('VTH-00725', 'OneVitiligo is a dedicated initiative for people living with vitiligo and those who support them. Our aim is to make information easier to understand and help people prepare for conversations about their care.')}
            </p>
            <a
              href="https://www.linkedin.com/company/symetrique-inc/"
              target="_blank"
              rel="noopener"
              className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-[#0B1F6B] hover:text-[#1D5FE0] transition-colors"
            >
              <svg viewBox="0 0 24 24" aria-hidden="true" className="w-4 h-4 fill-[#0A66C2] shrink-0">
                <path d="M20.45 20.45h-3.55v-5.57c0-1.33-.03-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12zM7.12 20.45H3.56V9h3.56v11.45zM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0z" />
              </svg>
              {tById('VTH-01105', 'Follow Symetrique on LinkedIn')}
            </a>
          </div>

          {/* Column 2 — Explore */}
          <div className="space-y-3">
            <h2 className="text-xs font-bold uppercase tracking-wider text-[#0B1F6B]">
              {tById('VTH-00726', 'Explore')}
            </h2>
            <ul className="space-y-2.5 text-xs sm:text-sm text-[#5B6785]">
              <li>
                <Link href="/understand-vitiligo" className="hover:text-[#1D5FE0] transition-colors">
                  {tById('VTH-00711', 'Understand Vitiligo')}
                </Link>
              </li>
              <li>
                <Link href="/understand-vitiligo/stigma-and-misconceptions" className="hover:text-[#1D5FE0] transition-colors">
                  {tById('VTH-00727', 'Stigma & Misconceptions')}
                </Link>
              </li>
              <li>
                <Link href="/living-with-vitiligo" className="hover:text-[#1D5FE0] transition-colors">
                  {tById('VTH-00712', 'My Life & Daily Living')}
                </Link>
              </li>
              <li>
                <Link href="/treatment-and-care" className="hover:text-[#1D5FE0] transition-colors">
                  {tById('VTH-00068', 'Treatment & Care')}
                </Link>
              </li>
              <li>
                <Link href="/latest-developments" className="hover:text-[#1D5FE0] transition-colors">
                  {tById('VTH-00713', 'Treatment Developments')}
                </Link>
              </li>
              <li>
                <Link href="/resources" className="hover:text-[#1D5FE0] transition-colors">
                  {tById('VTH-00714', 'Resources & Support')}
                </Link>
              </li>
              <li>
                <Link href="/faqs" className="hover:text-[#1D5FE0] transition-colors">
                  {t('Patient FAQs & Answers')}
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3 — OneVitiligo */}
          <div className="space-y-3">
            <h2 className="text-xs font-bold uppercase tracking-wider text-[#0B1F6B]">
              OneVitiligo
            </h2>
            <ul className="space-y-2.5 text-xs sm:text-sm text-[#5B6785]">
              <li>
                <Link href="/about" className="hover:text-[#1D5FE0] transition-colors">
                  {tById('VTH-00006', 'About us')}
                </Link>
              </li>
              <li>
                <Link href="/medical-advisory-board" className="hover:text-[#1D5FE0] transition-colors">
                  {tById('VTH-00742', 'Medical Advisory Board')}
                </Link>
              </li>
              <li>
                <Link href="/editorial-policy" className="hover:text-[#1D5FE0] transition-colors">
                  {tById('VTH-00743', 'Editorial Policy')}
                </Link>
              </li>
              <li>
                <Link href="/about#partner" className="hover:text-[#1D5FE0] transition-colors">
                  {tById('VTH-00728', 'Partner with us')}
                </Link>
              </li>
              <li>
                <Link href="/expert-insights#ask" className="hover:text-[#1D5FE0] transition-colors">
                  {tById('VTH-00979', 'Ask the Expert')}
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-[#1D5FE0] transition-colors">
                  {tById('VTH-00057', 'Contact')}
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="hover:text-[#1D5FE0] transition-colors">
                  {tById('VTH-00058', 'Privacy policy')}
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-[#1D5FE0] transition-colors">
                  {tById('VTH-00059', 'Terms of use')}
                </Link>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => {
                    resetConsent();
                    window.location.reload();
                  }}
                  className="hover:text-[#1D5FE0] transition-colors text-left"
                >
                  {tById('VTH-00729', 'Cookie settings')}
                </button>
              </li>
            </ul>
          </div>
        </div>

        {/* Medical Disclaimer */}
        <div className="p-4 sm:p-5 rounded-2xl bg-[#F8FAFF] border border-[#DDE5F5] text-xs text-[#5B6785] leading-relaxed mb-8">
          <p className="font-semibold text-[#0B1F6B] mb-1">{tById('VTH-00730', 'Medical Disclaimer')}</p>
          <p>
            {tById('VTH-00731', 'The information on OneVitiligo is for general education only. It is not medical advice and does not replace a consultation with a qualified doctor. Always speak to a dermatologist or your healthcare professional about your own skin and treatment. If you have urgent health concerns, contact a doctor or your local emergency service.')}
          </p>
        </div>

        {/* Bottom Bar: Copyright & Scroll to Top */}
        <div className="pt-6 border-t border-gray-100 flex items-center justify-between text-xs text-[#5B6785]">
          <p>
            {tById('VTH-00732', '© 2026 OneVitiligo. All rights reserved.')}{' '}
            <span className="whitespace-nowrap">
              ·{' '}
              {/* "{name}" marks where the company name goes; its position differs between languages. */}
              {tById('VTH-01103', 'An initiative by {name}')
                .split(/(\{name\})/)
                .map((part, i) =>
                  part === '{name}' ? (
                    <a
                      key={i}
                      href="https://thesymetrique.com/"
                      target="_blank"
                      rel="noopener"
                      className="font-semibold text-[#1D5FE0] hover:text-[#0B1F6B] underline-offset-2 hover:underline"
                    >
                      Symetrique
                    </a>
                  ) : (
                    part
                  ),
                )}
            </span>
          </p>

          <button
            onClick={scrollToTop}
            aria-label={tById('VTH-00741', 'Scroll back to top')}
            className="flex items-center space-x-1 hover:text-[#0B1F6B] transition-colors"
          >
            <span>{tById('VTH-00733', 'Back to top')}</span>
            <ArrowUp className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </footer>
  );
};
