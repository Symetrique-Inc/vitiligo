import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo';
import { JourneyPageTemplate } from '@/components/guide/JourneyPageTemplate';
import { segmentalVitiligoData } from '@/components/guide/segmentalVitiligoData';
import { PageSchema } from '@/components/PageSchema';
import { PageDateScope } from '@/components/LastUpdated';

export const generateMetadata = (): Promise<Metadata> => pageMetadata({
  title: 'Segmental Vitiligo: Spread & Treatment',
  description:
    'Segmental vitiligo affects one side or area of the body. See how it differs from non-segmental vitiligo, how it spreads and which treatments to discuss.',
  path: '/segmental-vitiligo',
});

export default function SegmentalVitiligoPage() {
  return (
    <>
      <PageSchema path="/segmental-vitiligo" />
      <PageDateScope path="/segmental-vitiligo"><JourneyPageTemplate data={segmentalVitiligoData} /></PageDateScope>
    </>
  );
}
