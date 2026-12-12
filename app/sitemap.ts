import { MetadataRoute } from 'next';
import { execFileSync } from 'child_process';
import { SITE_URL } from '@/lib/seo';

/**
 * Each public route and the source files its content comes from.
 * lastModified is the date of the latest git commit touching those files,
 * so it changes only when the page content really changes. If git history
 * is unavailable at build time (e.g. the Docker build excludes .git),
 * lastModified is omitted: Google prefers no date over an inaccurate one.
 *
 * Add new public pages here.
 */
const ROUTES: Array<{ path: string; sources: string[] }> = [
  { path: '/', sources: ['app/page.tsx', 'components/landing'] },
  { path: '/understand-vitiligo', sources: ['app/understand-vitiligo/page.tsx', 'app/understand-vitiligo/layout.tsx', 'components/guide/GuidePigmentDiagram.tsx'] },
  { path: '/understand-vitiligo/biology', sources: ['app/understand-vitiligo/biology', 'components/BiologyInfographic.tsx'] },
  { path: '/understand-vitiligo/stigma-and-misconceptions', sources: ['app/understand-vitiligo/stigma-and-misconceptions', 'components/StigmaCarousel.tsx'] },
  { path: '/treatment-and-care', sources: ['app/treatment-and-care'] },
  { path: '/latest-developments', sources: ['app/latest-developments'] },
  { path: '/living-with-vitiligo', sources: ['app/living-with-vitiligo'] },
  { path: '/journey-noticed', sources: ['app/journey-noticed', 'components/guide/journeyData.ts'] },
  { path: '/journey-changing', sources: ['app/journey-changing', 'components/guide/journeyData.ts'] },
  { path: '/journey-steady', sources: ['app/journey-steady', 'components/guide/journeyData.ts'] },
  { path: '/journey-long-journey', sources: ['app/journey-long-journey', 'components/guide/journeyData.ts'] },
  { path: '/journey-for-my-child', sources: ['app/journey-for-my-child', 'components/guide/journeyData.ts'] },
  { path: '/journey-for-loved-ones', sources: ['app/journey-for-loved-ones', 'components/guide/journeyData.ts'] },
  { path: '/about', sources: ['app/about'] },
  { path: '/medical-advisory-board', sources: ['app/medical-advisory-board'] },
  { path: '/editorial-policy', sources: ['app/editorial-policy'] },
  { path: '/resources', sources: ['app/resources', 'content/siteContent.ts'] },
  { path: '/faqs', sources: ['app/faqs', 'components/faq', 'data/faqData.ts'] },
  { path: '/expert-insights', sources: ['app/expert-insights', 'content/siteContent.ts', 'components/AskExpertForm.tsx'] },
  { path: '/share', sources: ['app/share'] },
  { path: '/contact', sources: ['app/contact'] },
  { path: '/privacy', sources: ['app/privacy'] },
  { path: '/terms', sources: ['app/terms'] },
];

function lastCommitDate(sources: string[]): Date | undefined {
  try {
    const out = execFileSync('git', ['log', '-1', '--format=%cI', '--', ...sources], {
      cwd: process.cwd(),
      stdio: ['ignore', 'pipe', 'ignore'],
      timeout: 5000,
    })
      .toString()
      .trim();
    return out ? new Date(out) : undefined;
  } catch {
    return undefined;
  }
}

export default function sitemap(): MetadataRoute.Sitemap {
  return ROUTES.map(({ path, sources }) => {
    const lastModified = lastCommitDate(sources);
    return {
      url: path === '/' ? SITE_URL : `${SITE_URL}${path}`,
      ...(lastModified ? { lastModified } : {}),
    };
  });
}
