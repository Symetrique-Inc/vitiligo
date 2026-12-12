import type { NextConfig } from "next";
import path from "path";

// Restrict libuv threadpool to prevent container thread exhaustion (OS error 11) on Hostinger
process.env.UV_THREADPOOL_SIZE = process.env.UV_THREADPOOL_SIZE || "2";

const nextConfig: NextConfig = {
  /* config options here */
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
  async redirects() {
    return [
      // Canonical host: send bare-domain requests to www (keeps path and query)
      {
        source: '/:path*',
        has: [{ type: 'host', value: 'onevitiligo.com' }],
        destination: 'https://www.onevitiligo.com/:path*',
        permanent: true,
      },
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
