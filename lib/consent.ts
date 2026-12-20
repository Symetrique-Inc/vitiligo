'use client';

import { useSyncExternalStore } from 'react';

// The visitor's cookie choice. Analytics runs only after an explicit "all".
export const CONSENT_KEY = 'vitiligo_hub_cookie_consent';
export const CONSENT_EVENT = 'onevitiligo-cookie-consent';
const LEGACY_KEY = 'onevitiligo_cookie_consent';

export type ConsentChoice = 'all' | 'essential';

export function readConsent(): ConsentChoice | null {
  try {
    const value = localStorage.getItem(CONSENT_KEY);
    return value === 'all' || value === 'essential' ? value : null;
  } catch {
    return null;
  }
}

/** Removes Google Analytics cookies (_ga, _ga_<id>, _gid, _gat) from this site. */
export function clearAnalyticsCookies() {
  const host = window.location.hostname;
  const domains = [undefined, host, `.${host}`, `.${host.replace(/^www\./, '')}`];
  document.cookie
    .split(';')
    .map((cookie) => cookie.split('=')[0].trim())
    .filter((name) => /^_ga($|_)|^_gid$|^_gat($|_)/.test(name))
    .forEach((name) => {
      for (const domain of domains) {
        document.cookie = `${name}=; Max-Age=0; path=/${domain ? `; domain=${domain}` : ''}`;
      }
    });
}

export function saveConsent(choice: ConsentChoice) {
  try {
    localStorage.setItem(CONSENT_KEY, choice);
  } catch {
    // Storage blocked: the choice still applies for this page view.
  }
  if (choice === 'essential') clearAnalyticsCookies();
  window.dispatchEvent(new CustomEvent(CONSENT_EVENT, { detail: { analytics: choice === 'all' } }));
}

/** Forgets the choice and deletes analytics cookies, so the banner asks again. */
export function resetConsent() {
  try {
    localStorage.removeItem(CONSENT_KEY);
    localStorage.removeItem(LEGACY_KEY);
  } catch {
    // Nothing stored.
  }
  clearAnalyticsCookies();
}

function subscribe(onChange: () => void) {
  window.addEventListener(CONSENT_EVENT, onChange);
  window.addEventListener('storage', onChange);
  return () => {
    window.removeEventListener(CONSENT_EVENT, onChange);
    window.removeEventListener('storage', onChange);
  };
}

/**
 * The visitor's stored choice: 'all', 'essential', null (not answered yet), or
 * 'pending' while rendering on the server / before hydration.
 */
export function useConsentChoice(): ConsentChoice | null | 'pending' {
  return useSyncExternalStore(subscribe, readConsent, () => 'pending' as const);
}

/** True only once the visitor has chosen "Accept all" (or allowed analytics in settings). */
export function useAnalyticsConsent(): boolean {
  return useSyncExternalStore(subscribe, () => readConsent() === 'all', () => false);
}
