import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo';
import { JourneyPageTemplate } from '@/components/guide/JourneyPageTemplate';
import { journeyForLovedOnesData } from '@/components/guide/journeyData';

export const generateMetadata = (): Promise<Metadata> => pageMetadata({
  title: 'Supporting Someone with Vitiligo: Family & Partner Guide',
  description:
    'How family members, partners and friends can offer empathetic, non-intrusive support to someone living with vitiligo.',
  path: '/journey-for-loved-ones',
});

export default function JourneyForLovedOnesPage() {
  return <JourneyPageTemplate data={journeyForLovedOnesData} />;
}
