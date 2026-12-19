import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo';
import { JourneyPageTemplate } from '@/components/guide/JourneyPageTemplate';
import { journeyForMyChildData } from '@/components/guide/journeyData';
import { PageSchema } from '@/components/PageSchema';
import { PageDateScope } from '@/components/LastUpdated';

export const generateMetadata = (): Promise<Metadata> => pageMetadata({
  title: 'Vitiligo in Children: Causes, Treatment & Tips',
  description:
    'Vitiligo in children: what parents should know about diagnosis, safe treatment choices, school life, sun care and emotional support for your child.',
  path: '/journey-for-my-child',
});

export default function JourneyForMyChildPage() {
  return (
    <>
      <PageSchema path="/journey-for-my-child" />
      <PageDateScope path="/journey-for-my-child"><JourneyPageTemplate data={journeyForMyChildData} /></PageDateScope>
    </>
  );
}
