import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo';
import { JourneyPageTemplate } from '@/components/guide/JourneyPageTemplate';
import { journeySteadyData } from '@/components/guide/journeyData';
import { PageSchema } from '@/components/PageSchema';
import { PageDateScope } from '@/components/LastUpdated';

export const generateMetadata = (): Promise<Metadata> => pageMetadata({
  title: 'Living with Stable Vitiligo: Management & Care',
  description:
    'A quiet period creates room to consider restoring colour, maintaining stability, or choosing not to pursue pigment treatment.',
  path: '/journey-steady',
});

export default function JourneySteadyPage() {
  return (
    <>
      <PageSchema path="/journey-steady" />
      <PageDateScope path="/journey-steady"><JourneyPageTemplate data={journeySteadyData} /></PageDateScope>
    </>
  );
}
