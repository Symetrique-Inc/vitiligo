import type { NextConfig } from "next";
import path from "path";
import { SITE_URL } from "./lib/site";

// Restrict libuv threadpool to prevent container thread exhaustion (OS error 11) on Hostinger
process.env.UV_THREADPOOL_SIZE = process.env.UV_THREADPOOL_SIZE || "2";

const siteHost = new URL(SITE_URL).hostname;

const nextConfig: NextConfig = {
  // Docker builds (deploy/, Dockerfile) set NEXT_OUTPUT=standalone to get a small image with
  // only the files the server needs. Hostinger shared hosting never sets it, so its build and
  // start are unchanged.
  output: process.env.NEXT_OUTPUT === 'standalone' ? 'standalone' : undefined,
  experimental: {
    agentFeedback: true,
    agentUpgrade: "security",
    cpus: 1,
    workerThreads: false,
    webpackBuildWorker: false,
  },
  webpack: (config) => {
    config.resolve.alias = {
      ...(config.resolve.alias || {}),
      '@': path.resolve(__dirname),
    };
    return config;
  },
  cacheComponents: true,
  partialPrefetching: true,
  // Security headers on every response. Deliberately no full Content-Security-Policy:
  // a strict script policy would need care for Google Tag Manager, so only the
  // safe directives are set here.
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          // Always use HTTPS for one year. No includeSubDomains, so any subdomain
          // that is still HTTP-only keeps working.
          { key: 'Strict-Transport-Security', value: 'max-age=31536000' },
          // Browsers must not guess file types (blocks MIME-sniffing attacks).
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          // Other sites may not show OneVitiligo inside a frame (clickjacking).
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          {
            key: 'Content-Security-Policy',
            // upgrade-insecure-requests is left out: Hostinger adds it on the live site,
            // and it would break local testing over plain http://localhost.
            value: "frame-ancestors 'self'; base-uri 'self'; object-src 'none'",
          },
          // Other sites see only our domain, never the full page address a visitor came from.
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          // The site uses no camera, microphone, location or payment features.
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=(), usb=(), browsing-topics=()' },
        ],
      },
    ];
  },
  async redirects() {
    return [
      // Canonical host: send bare-domain requests to www (keeps path and query)
      ...(siteHost.startsWith('www.')
        ? [
            {
              source: '/:path*',
              has: [{ type: 'host' as const, value: siteHost.slice(4) }],
              destination: `${SITE_URL}/:path*`,
              permanent: true,
            },
          ]
        : []),
      {
        source: '/faq',
        destination: '/faqs',
        permanent: true,
      },
      {
        source: '/find-a-doctor',
        destination: '/resources',
        permanent: true,
      },
      {
        source: '/understand/biology',
        destination: '/understand-vitiligo/biology',
        permanent: true,
      },
      {
        source: '/understand',
        destination: '/understand-vitiligo',
        permanent: true,
      },
      {
        source: '/understand/stigma',
        destination: '/understand-vitiligo/stigma-and-misconceptions',
        permanent: true,
      },
      {
        source: '/my-life',
        destination: '/living-with-vitiligo',
        permanent: true,
      },
      {
        source: '/treatment',
        destination: '/treatment-and-care',
        permanent: true,
      },
      {
        source: '/global-data',
        destination: '/understand-vitiligo#p02-s06',
        permanent: true,
      },
      {
        source: '/patient-journeys',
        destination: '/expert-insights',
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
