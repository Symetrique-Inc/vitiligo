import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo';
import { JourneyPageTemplate } from '@/components/guide/JourneyPageTemplate';
import { journeyNoticedData } from '@/components/guide/journeyData';
import { PageSchema } from '@/components/PageSchema';
import { PageDateScope } from '@/components/LastUpdated';

export const generateMetadata = (): Promise<Metadata> => pageMetadata({
  title: 'White Patches or Spots on Skin: Is It Vitiligo?',
  description:
    'White patches or spots on your skin? Compare common causes, from fungal infection to vitiligo, and learn when to see a dermatologist.',
  path: '/journey-noticed',
});

export default function JourneyNoticedPage() {
  return (
    <>
      <PageSchema path="/journey-noticed" />
      <PageDateScope path="/journey-noticed"><JourneyPageTemplate data={journeyNoticedData} /></PageDateScope>
    </>
  );
}
