'use client';

import { useEffect, useRef } from 'react';
import { GoogleTagManager as NextGoogleTagManager } from '@next/third-parties/google';
import { useIsLiveSite } from '@/lib/liveSite';
import { CONSENT_EVENT, readConsent, useAnalyticsConsent } from '@/lib/consent';

const GTM_ID = process.env.NEXT_PUBLIC_GTM_ID;

// Google Consent Mode v2 reads gtag-style `arguments` objects from the dataLayer,
// so this must push `arguments` itself rather than an array.
// eslint-disable-next-line @typescript-eslint/no-unused-vars
function gtag(...args: unknown[]) {
  window.dataLayer = window.dataLayer || [];
  // eslint-disable-next-line prefer-rest-params
  window.dataLayer.push(arguments);
}

// Queue the consent state before Google Tag Manager can load. Advertising is
// always denied: the site runs no ads and the banner only asks about analytics.
if (typeof window !== 'undefined') {
  gtag('consent', 'default', {
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
    analytics_storage: readConsent() === 'all' ? 'granted' : 'denied',
    functionality_storage: 'granted',
    security_storage: 'granted',
  });
  gtag('set', 'ads_data_redaction', true);
}

/**
 * Loads Google Tag Manager only for visitors who chose "Accept all", and only on
 * the live site. Visitors who choose "Essential only" or never answer the banner
 * get no Google script at all: nothing is sent to Google, not even cookieless pings.
 */
export function GoogleTagManager() {
  const isLive = useIsLiveSite();
  const hasConsent = useAnalyticsConsent();
  const loaded = useRef(false);

  useEffect(() => {
    const handleConsentChange = (event: Event) => {
      const { analytics } = (event as CustomEvent<{ analytics: boolean }>).detail;
      gtag('consent', 'update', { analytics_storage: analytics ? 'granted' : 'denied' });
    };
    window.addEventListener(CONSENT_EVENT, handleConsentChange);
    return () => window.removeEventListener(CONSENT_EVENT, handleConsentChange);
  }, []);

  const willLoad = Boolean(GTM_ID && isLive && hasConsent);

  useEffect(() => {
    // Consent withdrawn (e.g. in another tab) after GTM already loaded on this
    // page: reload so the Google script is gone completely.
    if (loaded.current && !willLoad) window.location.reload();
    loaded.current = willLoad;
  }, [willLoad]);

  if (!willLoad) return null;
  return <NextGoogleTagManager gtmId={GTM_ID as string} />;
}
