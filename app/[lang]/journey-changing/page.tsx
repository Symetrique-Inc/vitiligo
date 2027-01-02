import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo';
import { JourneyPageTemplate } from '@/components/guide/JourneyPageTemplate';
import { journeyChangingData } from '@/components/guide/journeyData';
import { PageSchema } from '@/components/PageSchema';
import { PageDateScope } from '@/components/LastUpdated';

export const generateMetadata = (): Promise<Metadata> => pageMetadata({
  title: 'What Causes Vitiligo to Spread? Signs & Care',
  description:
    'Why does vitiligo spread? Learn common triggers, the signs that it is active, which treatments may help slow it and when to contact your dermatologist.',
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
