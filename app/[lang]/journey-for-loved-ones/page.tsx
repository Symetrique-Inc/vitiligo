import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo';
import { JourneyPageTemplate } from '@/components/guide/JourneyPageTemplate';
import { journeyForLovedOnesData } from '@/components/guide/journeyData';
import { PageSchema } from '@/components/PageSchema';
import { PageDateScope } from '@/components/LastUpdated';

export const generateMetadata = (): Promise<Metadata> => pageMetadata({
  title: 'Supporting Someone with Vitiligo: Family Guide',
  description:
    'How family members, partners and friends can support someone with vitiligo: what to say, what to avoid and how to help without intruding.',
  path: '/journey-for-loved-ones',
});

export default function JourneyForLovedOnesPage() {
  return (
    <>
      <PageSchema path="/journey-for-loved-ones" />
      <PageDateScope path="/journey-for-loved-ones"><JourneyPageTemplate data={journeyForLovedOnesData} /></PageDateScope>
    </>
  );
}
