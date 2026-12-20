'use client';

import { useSyncExternalStore } from 'react';

// Analytics runs only on the live site. Localhost, LAN addresses, dev tunnels and
// preview hosts never load tracking scripts, so testing does not show up in reports.
const LIVE_HOSTS = new Set(['onevitiligo.com', 'www.onevitiligo.com']);

const noopSubscribe = () => () => {};
const isLiveHost = () => LIVE_HOSTS.has(window.location.hostname);
const isLiveHostOnServer = () => false;

/** True only in the browser, on onevitiligo.com or www.onevitiligo.com. */
export function useIsLiveSite(): boolean {
  return useSyncExternalStore(noopSubscribe, isLiveHost, isLiveHostOnServer);
}
