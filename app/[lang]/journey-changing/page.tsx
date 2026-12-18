import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo';
import { JourneyPageTemplate } from '@/components/guide/JourneyPageTemplate';
import { journeyChangingData } from '@/components/guide/journeyData';

export const generateMetadata = (): Promise<Metadata> => pageMetadata({
  title: 'Vitiligo Patches Changing: What It Means',
  description:
    'New patches can make the future feel uncertain. This journey explains the choices that matter when your main concern is ongoing skin change.',
  path: '/journey-changing',
});

export default function JourneyChangingPage() {
  return <JourneyPageTemplate data={journeyChangingData} />;
}
