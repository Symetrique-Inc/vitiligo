'use client';

import { useEffect } from 'react';
import { GoogleTagManager as NextGoogleTagManager } from '@next/third-parties/google';

const GTM_ID = process.env.NEXT_PUBLIC_GTM_ID || 'GTM-W36V4SLF';
const CONSENT_KEY = 'vitiligo_hub_cookie_consent';
const CONSENT_EVENT = 'onevitiligo-cookie-consent';

// Google Consent Mode v2 reads gtag-style `arguments` objects from the dataLayer,
// so this must push `arguments` itself rather than an array.
// eslint-disable-next-line @typescript-eslint/no-unused-vars
function gtag(...args: unknown[]) {
  window.dataLayer = window.dataLayer || [];
  // eslint-disable-next-line prefer-rest-params
  window.dataLayer.push(arguments);
}

function readStoredConsent(): boolean {
  try {
    return localStorage.getItem(CONSENT_KEY) === 'all';
  } catch {
    return false;
  }
}

// Queue the consent default as soon as this module runs in the browser. That is
// before hydration, so it is always ahead of GTM's own init script, which
// @next/third-parties runs after hydration.
if (typeof window !== 'undefined') {
  gtag('consent', 'default', {
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
    analytics_storage: readStoredConsent() ? 'granted' : 'denied',
    functionality_storage: 'granted',
    security_storage: 'granted',
    wait_for_update: 500,
  });
  gtag('set', 'ads_data_redaction', true);
}

/**
 * Loads Google Tag Manager with Google Consent Mode v2 (advanced mode).
 *
 * GTM loads for every visitor, but analytics cookies are only set after the
 * visitor chooses "Accept all". Until then Google tags send cookieless pings,
 * which GA4 uses to model visitors who decline. Advertising storage is always
 * denied: the site runs no ads and the cookie banner only asks about analytics.
 */
export function GoogleTagManager() {
  useEffect(() => {
    const handleConsentChange = (event: Event) => {
      const { analytics } = (event as CustomEvent<{ analytics: boolean }>).detail;
      gtag('consent', 'update', { analytics_storage: analytics ? 'granted' : 'denied' });
    };

    window.addEventListener(CONSENT_EVENT, handleConsentChange);
    return () => window.removeEventListener(CONSENT_EVENT, handleConsentChange);
  }, []);

  if (!GTM_ID) return null;

  return <NextGoogleTagManager gtmId={GTM_ID} />;
}
