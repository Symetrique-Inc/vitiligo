'use client';

import React, { useId, useState } from 'react';
import Link from '@/components/LocaleLink';
import { useLanguage } from '@/components/LanguageContext';
import { saveConsent, useConsentChoice, type ConsentChoice } from '@/lib/consent';
import { SITE_HOSTS } from '@/lib/site';

// The address without www., for the banner title in every language.
const siteName = SITE_HOSTS.find((host) => !host.startsWith('www.')) ?? SITE_HOSTS[0];

/**
 * Asks once whether the visitor allows optional (analytics) cookies. Accepting
 * and rejecting are equally easy: two identical buttons side by side.
 */
export const CookieBanner: React.FC = () => {
  const { tById } = useLanguage();
  const headingId = useId();
  // null = not answered yet. Old or unknown stored values (e.g. "settings") also read as null.
  const choice = useConsentChoice();
  const [dismissed, setDismissed] = useState(false); // hides the banner even if storage is blocked
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [analyticsAllowed, setAnalyticsAllowed] = useState(false);

  const choose = (answer: ConsentChoice) => {
    saveConsent(answer);
    setDismissed(true);
    setSettingsOpen(false);
  };

  if (choice !== null || dismissed) return null;

  const buttonClass =
    'w-full sm:w-auto min-h-12 px-6 py-3 rounded-full text-sm sm:text-base font-semibold bg-[#1D5FE0] text-white hover:bg-[#0B1F6B] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B1F6B]';

  return (
    <section
      aria-labelledby={headingId}
      className="fixed z-50 inset-x-3 bottom-3 sm:inset-x-6 sm:bottom-6 mx-auto max-w-[1120px] max-h-[85vh] overflow-y-auto rounded-3xl bg-white border border-[#DDE5F5] shadow-2xl p-5 sm:p-8 animate-fadeIn"
    >
      <h2 id={headingId} className="text-xl sm:text-2xl font-bold text-[#0B1F6B]">
        {tById('VTH-01094', 'Cookies on onevitiligo.com').replace('onevitiligo.com', siteName)}
      </h2>
      <p className="mt-3 text-sm sm:text-base text-[#1E2A4A] leading-relaxed">
        {tById('VTH-01095', 'Cookies help us give you the best experience. Necessary cookies are required for the site to work. Optional analytics cookies help us understand which pages are useful so we can improve the site. We never show ads or sell your data.')}{' '}
        <Link href="/privacy" className="text-[#1D5FE0] underline underline-offset-2 hover:text-[#0B1F6B]">
          {tById('VTH-01102', 'Read our privacy policy')}
        </Link>
      </p>

      {settingsOpen && (
        <div className="mt-5 p-4 rounded-2xl bg-[#F8FAFF] border border-[#DDE5F5] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <label className="flex items-start gap-3 text-sm text-[#1E2A4A] cursor-pointer">
            <input
              type="checkbox"
              checked={analyticsAllowed}
              onChange={(event) => setAnalyticsAllowed(event.target.checked)}
              className="mt-1 w-4 h-4 accent-[#1D5FE0]"
            />
            <span>
              <span className="font-semibold">{tById('VTH-01099', 'Analytics cookies')}</span>
              <span className="block text-xs sm:text-sm text-[#5B6785]">
                {tById('VTH-01100', 'Allow analytics to measure site usage and help us understand which pages are useful.')}
              </span>
            </span>
          </label>
          <button
            type="button"
            onClick={() => choose(analyticsAllowed ? 'all' : 'essential')}
            className="shrink-0 min-h-11 px-5 py-2.5 rounded-full text-sm font-semibold bg-white border-2 border-[#1D5FE0] text-[#1D5FE0] hover:bg-[#EAF2FF] transition-colors"
          >
            {tById('VTH-01101', 'Save preferences')}
          </button>
        </div>
      )}

      <div className="mt-6 flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => setSettingsOpen((open) => !open)}
          aria-expanded={settingsOpen}
          className="self-center sm:self-auto text-sm sm:text-base text-[#1D5FE0] underline underline-offset-2 hover:text-[#0B1F6B]"
        >
          {tById('VTH-01096', 'Customize cookie preferences')}
        </button>
        <div className="flex flex-col sm:flex-row gap-3">
          <button type="button" onClick={() => choose('all')} className={buttonClass}>
            {tById('VTH-01097', 'Accept additional cookies')}
          </button>
          <button type="button" onClick={() => choose('essential')} className={buttonClass}>
            {tById('VTH-01098', 'Reject additional cookies')}
          </button>
        </div>
      </div>
    </section>
  );
};
