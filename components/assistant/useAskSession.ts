'use client';

import { useCallback, useEffect, useState } from 'react';

interface SessionInfo {
  available: boolean;
  /** The visitor agreed and passed the human check; questions are accepted. */
  ready: boolean;
  /** Cloudflare Turnstile key; null when the check is off (local development). */
  siteKey: string | null;
}

export type StartResult = 'ok' | 'not_verified' | 'too_many' | 'error';

/** The visitor's permission to use the assistant (see app/api/assistant/session). `info` is null while loading. */
export function useAskSession() {
  const [info, setInfo] = useState<SessionInfo | null>(null);
  /** This session used up its questions: the next start needs a new human check. */
  const [renew, setRenew] = useState(false);

  useEffect(() => {
    let active = true;
    fetch('/api/assistant/session', { cache: 'no-store' })
      .then((res) => (res.ok ? (res.json() as Promise<SessionInfo>) : Promise.reject(new Error())))
      .catch(() => ({ available: false, ready: false, siteKey: null }))
      .then((next) => active && setInfo(next));
    return () => {
      active = false;
    };
  }, []);

  const start = useCallback(
    async (token: string | null): Promise<StartResult> => {
      try {
        const res = await fetch('/api/assistant/session', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ consent: true, token, renew }),
        });
        if (!res.ok) return res.status === 403 ? 'not_verified' : res.status === 429 ? 'too_many' : 'error';
        setRenew(false);
        setInfo((current) => current && { ...current, ready: true });
        return 'ok';
      } catch {
        return 'error';
      }
    },
    [renew],
  );

  /** Shows the notice again: the session ended or was used up. */
  const reopen = useCallback((needsNewCheck = false) => {
    setRenew(needsNewCheck);
    setInfo((current) => current && { ...current, ready: false });
  }, []);

  return { info, start, reopen };
}
