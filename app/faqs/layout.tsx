import type { Metadata } from 'next';
import { FAQ_ITEMS } from '@/data/faqData';

export const metadata: Metadata = {
  title: 'Vitiligo FAQs: Treatment, Children & Pregnancy',
  description:
    'Browse answers about vitiligo diagnosis, creams, phototherapy, diet, sunscreen, relationships, children, pregnancy and everyday care.',
  alternates: {
    canonical: 'https://www.onevitiligo.com/faqs',
  },
  openGraph: {
    title: 'Vitiligo FAQs: Treatment, Children & Pregnancy | OneVitiligo',
    description:
      'Browse answers about vitiligo diagnosis, creams, phototherapy, diet, sunscreen, relationships, children, pregnancy and everyday care.',
    url: 'https://www.onevitiligo.com/faqs',
    siteName: 'OneVitiligo',
    images: [
      {
        url: '/images/hero-panoramic.jpg',
        width: 1200,
        height: 630,
        alt: 'OneVitiligo Patient FAQ Centre',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Vitiligo FAQs: Treatment, Children & Pregnancy | OneVitiligo',
    description:
      'Browse answers about vitiligo diagnosis, creams, phototherapy, diet, sunscreen, relationships, children, pregnancy and everyday care.',
    images: ['/images/hero-panoramic.jpg'],
  },
};

export default function FaqsLayout({ children }: { children: React.ReactNode }) {
  // Generate Schema.org FAQPage structured data
  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    'mainEntity': FAQ_ITEMS.slice(0, 35).map((item) => ({
      '@type': 'Question',
      'name': item.question,
      'acceptedAnswer': {
        '@type': 'Answer',
        'text': `${item.answer.join(' ')}${item.medicalAdvice ? ` Clinical Guidance: ${item.medicalAdvice}` : ''}`,
      },
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      {children}
    </>
  );
}
