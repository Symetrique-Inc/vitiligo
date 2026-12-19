import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo';
import { PageSchema } from '@/components/PageSchema';
import { PageDateScope } from '@/components/LastUpdated';

export const generateMetadata = (): Promise<Metadata> => pageMetadata({
  title: 'Vitiligo Support & Mental Health Resources',
  description:
    'Find practical guidance for living with vitiligo, mental health support resources and tips for choosing a dermatologist.',
  path: '/resources',
});

export default function ResourcesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <PageSchema path="/resources" />
      <PageDateScope path="/resources">{children}</PageDateScope>
    </>
  );
}

