import type { Metadata } from 'next';

export const SITE_URL = 'https://www.onevitiligo.com';
export const SITE_NAME = 'OneVitiligo';

export const DEFAULT_OG_IMAGE = {
  url: '/images/hero-panoramic.jpg',
  width: 1200,
  height: 630,
  alt: 'A diverse group of people of different ages and skin tones living with vitiligo.',
};

interface PageMetadataInput {
  /** Page title without the " | OneVitiligo" suffix (added here unless the title already names the brand). */
  title: string;
  description: string;
  /** Route path, e.g. '/faqs'. Use '/' for the home page. */
  path: string;
  /** Optional share image; defaults to the site-wide hero image. */
  image?: { url: string; width?: number; height?: number; alt: string };
}

/**
 * Builds complete per-page metadata.
 *
 * Next.js merges metadata shallowly: a page that sets `openGraph` or `twitter`
 * replaces the root layout's object entirely. This helper always emits the full
 * set (canonical, Open Graph with image/siteName/locale, Twitter card) so no
 * page loses its share image or inherits the home page's Twitter text.
 */
export function pageMetadata({ title, description, path, image = DEFAULT_OG_IMAGE }: PageMetadataInput): Metadata {
  const url = path === '/' ? SITE_URL : `${SITE_URL}${path}`;
  const socialTitle = title.includes(SITE_NAME) ? title : `${title} | ${SITE_NAME}`;

  return {
    // `absolute` because the root layout's "%s | OneVitiligo" template does not
    // reach pages nested two levels deep (e.g. /understand-vitiligo/biology).
    title: { absolute: socialTitle },
    description,
    alternates: { canonical: url },
    openGraph: {
      title: socialTitle,
      description,
      url,
      siteName: SITE_NAME,
      locale: 'en_US',
      type: 'website',
      images: [image],
    },
    twitter: {
      card: 'summary_large_image',
      title: socialTitle,
      description,
      images: [image.url],
    },
  };
}
