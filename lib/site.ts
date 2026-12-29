// Site-wide constants, safe to import anywhere (no request-time APIs).

// The public address, from NEXT_PUBLIC_SITE_URL in .env. It is compiled in when the site is built.
// This fallback is the only place the address is written in the code.
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://www.onevitiligo.com').replace(/\/+$/, '');

const siteHost = new URL(SITE_URL).hostname;
/** The site's host names, with and without www. */
export const SITE_HOSTS = [siteHost, siteHost.startsWith('www.') ? siteHost.slice(4) : `www.${siteHost}`];
export const SITE_NAME = 'OneVitiligo';

export const DEFAULT_OG_IMAGE = {
  url: '/images/hero-panoramic.jpg',
  width: 1200,
  height: 630,
  alt: 'A diverse group of people of different ages and skin tones living with vitiligo.',
};
