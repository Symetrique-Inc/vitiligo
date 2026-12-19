import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo';
import { FAQ_ITEMS } from '@/data/faqData';
import { PageSchema } from '@/components/PageSchema';

export const generateMetadata = (): Promise<Metadata> => pageMetadata({
  title: 'Vitiligo FAQs: Treatment, Children & Pregnancy',
  description:
    'Browse answers about vitiligo diagnosis, creams, phototherapy, diet, sunscreen, relationships, children, pregnancy and everyday care.',
  path: '/faqs',
  image: { url: '/images/hero-panoramic.jpg', width: 1200, height: 630, alt: 'OneVitiligo Patient FAQ Centre' },
});

export default function FaqsLayout({ children }: { children: React.ReactNode }) {
  // Generate Schema.org FAQPage structured data
  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    'mainEntity': FAQ_ITEMS.map((item) => ({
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
      <PageSchema path="/faqs" />
      {children}
    </>
  );
}
