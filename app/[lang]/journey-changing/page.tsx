import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo';
import { JourneyPageTemplate } from '@/components/guide/JourneyPageTemplate';
import { journeyChangingData } from '@/components/guide/journeyData';
import { PageSchema } from '@/components/PageSchema';
import { PageDateScope } from '@/components/LastUpdated';

export const generateMetadata = (): Promise<Metadata> => pageMetadata({
  title: 'Vitiligo Patches Changing: What It Means',
  description:
    'New patches can make the future feel uncertain. This journey explains the choices that matter when your main concern is ongoing skin change.',
  path: '/journey-changing',
});

export default function JourneyChangingPage() {
  return (
    <>
      <PageSchema path="/journey-changing" />
      <PageDateScope path="/journey-changing"><JourneyPageTemplate data={journeyChangingData} /></PageDateScope>
    </>
  );
}
