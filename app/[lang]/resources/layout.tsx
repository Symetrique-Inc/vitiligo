import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo';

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
  return <>{children}</>;
}

