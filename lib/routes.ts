import type { UrlLocale } from '@/lib/i18n';

/**
 * Every public page, in one place. Used by the sitemap and by the per-page
 * structured data (BreadcrumbList, MedicalWebPage, Article).
 *
 * - label:   short name shown in the breadcrumb trail (translated for /hi/ pages from data/en_translations.json)
 * - title:   the page's title, as in its metadata
 * - parent:  path of the parent page in the breadcrumb trail ('/' when omitted)
 * - kind:    'guide' = health guide (MedicalWebPage), 'article' = dated news page (Article), 'page' = other
 * - sources: files that make up the page; when one changes, scripts/update-page-dates.mjs sets the
 *   page's "last updated" date. 'file.ts#name' means only that export of a shared file.
 * - untranslated: URL languages whose copy of the page is not fully translated yet. That copy still
 *   works for visitors but is kept out of search (noindex, no hreflang, not in the sitemap).
 *
 * When a real, confirmed clinician has reviewed a guide, add
 *   review: { reviewerName, credentials, reviewerUrl, lastReviewed: 'YYYY-MM-DD' }
 * The guide then shows "Medically reviewed by ..." and its structured data includes
 * reviewedBy / lastReviewed. reviewerUrl is a public profile where readers can check them.
 * Never add a reviewer who has not actually reviewed the page or agreed to be named.
 */
export interface SiteRoute {
  path: string;
  label: string;
  title: string;
  parent?: string;
  kind: 'guide' | 'article' | 'page';
  sources: string[];
  review?: { reviewerName: string; credentials: string; reviewerUrl: string; lastReviewed: string };
  untranslated?: UrlLocale[];
}

/**
 * URL languages search engines may index. Hindi pages work for visitors but stay out of search
 * (noindex, no hreflang, not in the sitemap) until a native speaker has reviewed the Hindi text.
 * Add 'hi' here once that review is done.
 */
export const INDEXABLE_LOCALES: UrlLocale[] = ['en'];

/**
 * Whether this page's copy in this URL language should be indexed: the language is open for
 * indexing and the page is fully translated (English always is).
 */
export function isIndexable(path: string, locale: UrlLocale): boolean {
  if (locale === 'en') return true;
  return INDEXABLE_LOCALES.includes(locale) && !ROUTES.find((r) => r.path === path)?.untranslated?.includes(locale);
}

export const ROUTES: SiteRoute[] = [
  { path: '/', label: 'Home', title: 'OneVitiligo: Vitiligo Symptoms, Causes, Treatment & Support', kind: 'page', sources: ['app/[lang]/page.tsx', 'components/landing'] },
  { path: '/understand-vitiligo', label: 'Understand vitiligo', title: 'What Is Vitiligo? Symptoms, Causes & Types', kind: 'guide', sources: ['app/[lang]/understand-vitiligo/page.tsx', 'app/[lang]/understand-vitiligo/UnderstandVitiligoContent.tsx', 'app/[lang]/understand-vitiligo/layout.tsx', 'components/guide/GuidePigmentDiagram.tsx'] },
  { path: '/understand-vitiligo/biology', label: 'How vitiligo affects the skin', title: 'What Causes Vitiligo? Melanocytes Explained', parent: '/understand-vitiligo', kind: 'guide', sources: ['app/[lang]/understand-vitiligo/biology', 'components/BiologyInfographic.tsx'] },
  { path: '/segmental-vitiligo', label: 'Segmental vitiligo', title: 'Segmental Vitiligo: Spread & Treatment', parent: '/understand-vitiligo', kind: 'guide', sources: ['app/[lang]/segmental-vitiligo', 'components/guide/segmentalVitiligoData.ts'], untranslated: ['hi'] },
  { path: '/understand-vitiligo/stigma-and-misconceptions', label: 'Stigma, myths & facts', title: 'Vitiligo Myths & Facts: Is It Contagious?', parent: '/understand-vitiligo', kind: 'guide', sources: ['app/[lang]/understand-vitiligo/stigma-and-misconceptions', 'components/StigmaCarousel.tsx'] },
  { path: '/treatment-and-care', label: 'Treatment and care', title: 'Vitiligo Treatment: Creams, UVB Light & Surgery', kind: 'guide', sources: ['app/[lang]/treatment-and-care'] },
  { path: '/vitiligo-creams', label: 'Vitiligo creams', title: 'Vitiligo Creams: Types, Use & Side Effects', parent: '/treatment-and-care', kind: 'guide', sources: ['app/[lang]/vitiligo-creams', 'components/guide/vitiligoCreamsData.ts'], untranslated: ['hi'] },
  { path: '/latest-developments', label: 'Latest developments', title: 'New Vitiligo Treatments 2026: Research & News', kind: 'article', sources: ['app/[lang]/latest-developments'] },
  { path: '/living-with-vitiligo', label: 'Living with vitiligo', title: 'Living with Vitiligo: Sun Care, Makeup & Coping', kind: 'guide', sources: ['app/[lang]/living-with-vitiligo'] },
  { path: '/journey-noticed', label: 'Noticed a white patch', title: 'White Patches or Spots on Skin: Is It Vitiligo?', kind: 'guide', sources: ['app/[lang]/journey-noticed', 'components/guide/journeyData.ts#journeyNoticedData'] },
  { path: '/journey-changing', label: 'Patches changing', title: 'What Causes Vitiligo to Spread? Signs & Care', kind: 'guide', sources: ['app/[lang]/journey-changing', 'components/guide/journeyData.ts#journeyChangingData'] },
  { path: '/journey-steady', label: 'Stable vitiligo', title: 'Living with Stable Vitiligo: Management & Care', kind: 'guide', sources: ['app/[lang]/journey-steady', 'components/guide/journeyData.ts#journeySteadyData'] },
  { path: '/journey-long-journey', label: 'Long-term vitiligo', title: 'Long-Term Vitiligo: Outlook & Next Steps', kind: 'guide', sources: ['app/[lang]/journey-long-journey', 'components/guide/journeyData.ts#journeyLongJourneyData'] },
  { path: '/journey-for-my-child', label: 'Vitiligo in children', title: 'Vitiligo in Children: Causes, Treatment & Tips', kind: 'guide', sources: ['app/[lang]/journey-for-my-child', 'components/guide/journeyData.ts#journeyForMyChildData'], untranslated: ['hi'] },
  { path: '/journey-for-loved-ones', label: 'Supporting someone', title: 'Supporting Someone with Vitiligo: Family Guide', kind: 'guide', sources: ['app/[lang]/journey-for-loved-ones', 'components/guide/journeyData.ts#journeyForLovedOnesData'] },
  { path: '/about', label: 'About', title: 'About OneVitiligo — An Initiative by Symetrique', kind: 'page', sources: ['app/[lang]/about'] },
  { path: '/medical-advisory-board', label: 'Medical advisory board', title: 'Medical Advisory Board', kind: 'page', sources: ['app/[lang]/medical-advisory-board'], untranslated: ['hi'] },
  { path: '/editorial-policy', label: 'Editorial policy', title: 'Editorial Policy & Medical Sourcing Standards', kind: 'page', sources: ['app/[lang]/editorial-policy'], untranslated: ['hi'] },
  { path: '/resources', label: 'Resources', title: 'Vitiligo Support & Mental Health Resources', kind: 'page', sources: ['app/[lang]/resources', 'content/siteContent.ts'] },
  { path: '/faqs', label: "FAQ's", title: 'Vitiligo FAQ: Contagious? Curable? Genetic?', kind: 'page', sources: ['app/[lang]/faqs', 'components/faq', 'data/faqData.ts'], untranslated: ['hi'] },
  { path: '/expert-insights', label: 'Expert insights', title: 'Vitiligo Expert Advice & Dermatologist Q&A', kind: 'page', sources: ['app/[lang]/expert-insights', 'content/siteContent.ts', 'components/AskExpertForm.tsx'] },
  { path: '/share', label: 'Share your story', title: 'Share Your Vitiligo Story', kind: 'page', sources: ['app/[lang]/share'] },
  { path: '/contact', label: 'Contact', title: 'Contact OneVitiligo & Community Support', kind: 'page', sources: ['app/[lang]/contact'] },
  { path: '/privacy', label: 'Privacy policy', title: 'Privacy Policy', kind: 'page', sources: ['app/[lang]/privacy'], untranslated: ['hi'] },
  { path: '/terms', label: 'Terms of use', title: 'Terms of Use', kind: 'page', sources: ['app/[lang]/terms'] },
];
