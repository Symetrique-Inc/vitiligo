import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo';
import { JourneyPageTemplate } from '@/components/guide/JourneyPageTemplate';
import { journeySteadyData } from '@/components/guide/journeyData';

export const generateMetadata = (): Promise<Metadata> => pageMetadata({
  title: 'Living with Stable Vitiligo: Management & Care',
  description:
    'A quiet period creates room to consider restoring colour, maintaining stability, or choosing not to pursue pigment treatment.',
  path: '/journey-steady',
});

export default function JourneySteadyPage() {
  return <JourneyPageTemplate data={journeySteadyData} />;
}
