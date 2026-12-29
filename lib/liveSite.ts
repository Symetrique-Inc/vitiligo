'use client';

import { useSyncExternalStore } from 'react';
import { SITE_HOSTS } from '@/lib/site';

// Analytics runs only on the live site. Localhost, LAN addresses, dev tunnels and
// preview hosts never load tracking scripts, so testing does not show up in reports.
const LIVE_HOSTS = new Set(SITE_HOSTS);

const noopSubscribe = () => () => {};
const isLiveHost = () => LIVE_HOSTS.has(window.location.hostname);
const isLiveHostOnServer = () => false;

/** True only in the browser, on the public address (NEXT_PUBLIC_SITE_URL), with or without www. */
export function useIsLiveSite(): boolean {
  return useSyncExternalStore(noopSubscribe, isLiveHost, isLiveHostOnServer);
}
