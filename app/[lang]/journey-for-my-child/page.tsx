import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo';
import { JourneyPageTemplate } from '@/components/guide/JourneyPageTemplate';
import { journeyForMyChildData } from '@/components/guide/journeyData';

export const generateMetadata = (): Promise<Metadata> => pageMetadata({
  title: 'Vitiligo in Children: A Guide for Parents',
  description:
    'What parents should know about vitiligo in children: diagnosis, treatment choices, school life, and emotional support.',
  path: '/journey-for-my-child',
});

export default function JourneyForMyChildPage() {
  return <JourneyPageTemplate data={journeyForMyChildData} />;
}
