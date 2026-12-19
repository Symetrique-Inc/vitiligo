import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo';
import { JourneyPageTemplate } from '@/components/guide/JourneyPageTemplate';
import { journeyNoticedData } from '@/components/guide/journeyData';
import { PageSchema } from '@/components/PageSchema';
import { PageDateScope } from '@/components/LastUpdated';

export const generateMetadata = (): Promise<Metadata> => pageMetadata({
  title: 'White Patches on Skin: Is It Vitiligo?',
  description:
    'Noticed white patches on your skin? Not every light patch is vitiligo. Learn other common causes, when to see a dermatologist and what to ask.',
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
