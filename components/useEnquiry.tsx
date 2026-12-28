'use client';

import { useState } from 'react';
import { useLanguage } from '@/components/LanguageContext';

type State = 'idle' | 'sending' | 'sent' | 'error' | 'limited';

/** Sends a public form to /api/enquiries. "sent" is only reached once the message is saved. */
export function useEnquiry() {
  const { locale } = useLanguage();
  const [state, setState] = useState<State>('idle');
  const [website, setWebsite] = useState('');

  const send = async (data: Record<string, unknown>) => {
    if (state === 'sending') return;
    setState('sending');
    try {
      const res = await fetch('/api/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...data, locale, website }),
      });
      setState(res.ok ? 'sent' : res.status === 429 ? 'limited' : 'error');
    } catch {
      setState('error');
    }
  };

  return {
    state,
    send,
    reset: () => setState('idle'),
    /** Hidden from people and screen readers; bots fill it in and are ignored. */
    trap: (
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <input type="text" name="website" tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
      </div>
    ),
  };
}

/** The message shown when a form could not be sent. What the visitor typed stays in the form. */
export function EnquiryError({ state }: { state: State }) {
  const { t } = useLanguage();
  return (
    <p role="alert" className={state === 'error' || state === 'limited' ? 'text-sm font-semibold text-[#B42318]' : 'hidden'}>
      {state === 'limited' && t('Too many messages. Please try again later.')}
      {state === 'error' && t('Your message could not be sent. Please try again.')}
    </p>
  );
}
