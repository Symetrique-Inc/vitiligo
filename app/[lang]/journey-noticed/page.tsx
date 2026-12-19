import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo';
import { JourneyPageTemplate } from '@/components/guide/JourneyPageTemplate';
import { journeyNoticedData } from '@/components/guide/journeyData';
import { PageSchema } from '@/components/PageSchema';
import { PageDateScope } from '@/components/LastUpdated';

export const generateMetadata = (): Promise<Metadata> => pageMetadata({
  title: 'Noticed a White Patch on Your Skin?',
  description:
    'Noticed a white patch on your skin? Not every light patch is vitiligo. What to note, when to see a dermatologist and which questions to ask first.',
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
