import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo';
import { JourneyPageTemplate } from '@/components/guide/JourneyPageTemplate';
import { journeyLongJourneyData } from '@/components/guide/journeyData';

export const generateMetadata = (): Promise<Metadata> => pageMetadata({
  title: 'Living with Long-Term Vitiligo: Long-Term Outlook',
  description:
    'Understanding why earlier plans were limited, what new medical options exist, and what makes a next step worth considering.',
  path: '/journey-long-journey',
});

export default function JourneyLongJourneyPage() {
  return <JourneyPageTemplate data={journeyLongJourneyData} />;
}
