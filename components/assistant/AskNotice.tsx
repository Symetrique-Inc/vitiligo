'use client';

import React, { useRef, useState } from 'react';
import { Heart, ShieldCheck, Stethoscope } from 'lucide-react';
import Link from '@/components/LocaleLink';
import { useLanguage } from '@/components/LanguageContext';
import type { StartResult } from './useAskSession';
import { humanToken } from './turnstile';

const POINTS = [
  { icon: Heart, text: 'Ask anything about vitiligo, big or small. No question is silly.' },
  { icon: ShieldCheck, text: 'No account needed. We don’t ask for your name, phone number or email.' },
  { icon: Stethoscope, text: 'Our AI helps you understand vitiligo. Your doctor is still the best person for advice about your skin.' },
];

/**
 * Shown before the first question: a short welcome, the agreement that the chat is kept, and the
 * human check. If the meaning of the agreement changes, raise NOTICE_VERSION in lib/assistantSession.ts.
 * Keep it friendly and free of technical details; those are in the privacy policy.
 */
export function AskNotice({
  siteKey,
  onStart,
}: {
  siteKey: string | null;
  onStart: (token: string | null) => Promise<StartResult>;
}) {
  const { t, locale } = useLanguage();
  const [agreed, setAgreed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const checkRef = useRef<HTMLDivElement>(null);

  const start = async () => {
    if (!agreed) {
      setProblem(t('Please tick the box above to start.'));
      return;
    }
    setBusy(true);
    setProblem(null);
    try {
      // A session that is still valid needs no new check; the server decides.
      let result = await onStart(null);
      if (result === 'not_verified' && siteKey && checkRef.current) {
        result = await onStart(await humanToken(checkRef.current, siteKey, locale));
      }
      if (result === 'ok') return;
      setProblem(
        result === 'too_many'
          ? t('Too many tries. Please try again after 10 minutes.')
          : t('Sorry, we are having a small problem. Please try again in a minute or two.'),
      );
    } catch {
      setProblem(t('We could not start the chat. Please check your internet connection or ad blocker and try again.'));
    }
    setBusy(false);
  };

  return (
    <section aria-labelledby="ask-notice" className="w-full rounded-2xl border border-[#DDE5F5] bg-white p-5 text-left shadow-sm sm:p-6">
      <h2 id="ask-notice" className="text-lg font-bold text-[#0B1F6B]">{t('Welcome! How can we help?')}</h2>
      <ul className="mt-3 space-y-2.5">
        {POINTS.map(({ icon: Icon, text }) => (
          <li key={text} className="flex items-start gap-3 text-sm leading-relaxed text-[#1E2A4A]">
            <Icon className="mt-0.5 h-4 w-4 shrink-0 text-[#1D5FE0]" aria-hidden="true" />
            <span>{t(text)}</span>
          </li>
        ))}
      </ul>

      <label className="mt-4 flex cursor-pointer items-start gap-3 rounded-xl bg-[#F6F9FF] p-3.5 text-sm leading-relaxed text-[#1E2A4A]">
        <input
          type="checkbox"
          checked={agreed}
          onChange={(e) => {
            setAgreed(e.target.checked);
            setProblem(null);
          }}
          className="mt-1 h-4 w-4 shrink-0 accent-[#1D5FE0]"
        />
        <span>
          {t('I agree that OneVitiligo keeps this chat, without my name, to improve its answers and support vitiligo research.')}
        </span>
      </label>

      <div ref={checkRef} className="mt-4 empty:hidden" />
      {problem && <p role="alert" className="mt-4 text-sm font-semibold text-[#B42318]">{problem}</p>}

      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-3">
        <button
          type="button"
          onClick={() => void start()}
          disabled={busy}
          className="min-h-11 rounded-xl bg-[#0B1F6B] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1D5FE0] disabled:cursor-wait disabled:opacity-70"
        >
          {busy ? t('One moment…') : t('Start chatting')}
        </button>
        <Link href="/privacy#assistant" className="text-sm font-medium text-[#1D5FE0] underline underline-offset-2">
          {t('Privacy policy')}
        </Link>
      </div>
    </section>
  );
}
