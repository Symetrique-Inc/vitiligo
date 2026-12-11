'use client';

import { useEffect, useState } from 'react';
import { GoogleTagManager as NextGoogleTagManager } from '@next/third-parties/google';

const GTM_ID = process.env.NEXT_PUBLIC_GTM_ID || 'GTM-W36V4SLF';
const CONSENT_KEY = 'vitiligo_hub_cookie_consent';
const CONSENT_EVENT = 'onevitiligo-cookie-consent';

export function GoogleTagManager() {
  const [analyticsAllowed, setAnalyticsAllowed] = useState(false);

  useEffect(() => {
    const currentConsent = localStorage.getItem(CONSENT_KEY);
    setAnalyticsAllowed(currentConsent === 'all');

    const handleConsentChange = (event: Event) => {
      const consentEvent = event as CustomEvent<{ analytics: boolean }>;
      setAnalyticsAllowed(consentEvent.detail.analytics);
    };

    window.addEventListener(CONSENT_EVENT, handleConsentChange);
    return () => window.removeEventListener(CONSENT_EVENT, handleConsentChange);
  }, []);

  if (!analyticsAllowed || !GTM_ID) return null;

  return <NextGoogleTagManager gtmId={GTM_ID} />;
}
