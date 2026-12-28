import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo';
import { JourneyPageTemplate } from '@/components/guide/JourneyPageTemplate';
import { vitiligoCreamsData } from '@/components/guide/vitiligoCreamsData';
import { PageSchema } from '@/components/PageSchema';
import { PageDateScope } from '@/components/LastUpdated';

export const generateMetadata = (): Promise<Metadata> => pageMetadata({
  title: 'Vitiligo Creams: Types, Use & Side Effects',
  description:
    'Compare steroid, tacrolimus, pimecrolimus and ruxolitinib creams for vitiligo: what each does, how to apply it, side effects and how long results take.',
  path: '/vitiligo-creams',
});

export default function VitiligoCreamsPage() {
  return (
    <>
      <PageSchema path="/vitiligo-creams" />
      <PageDateScope path="/vitiligo-creams"><JourneyPageTemplate data={vitiligoCreamsData} /></PageDateScope>
    </>
  );
}
