import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo';
import { JourneyPageTemplate } from '@/components/guide/JourneyPageTemplate';
import { journeyLongJourneyData } from '@/components/guide/journeyData';
import { PageSchema } from '@/components/PageSchema';
import { PageDateScope } from '@/components/LastUpdated';

export const generateMetadata = (): Promise<Metadata> => pageMetadata({
  title: 'Long-Term Vitiligo: Outlook & Next Steps',
  description:
    'Understanding why earlier plans were limited, what new medical options exist, and what makes a next step worth considering.',
  path: '/journey-long-journey',
});

export default function JourneyLongJourneyPage() {
  return (
    <>
      <PageSchema path="/journey-long-journey" />
      <PageDateScope path="/journey-long-journey"><JourneyPageTemplate data={journeyLongJourneyData} /></PageDateScope>
    </>
  );
}
