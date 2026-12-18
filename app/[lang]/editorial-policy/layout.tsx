import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo';

export const generateMetadata = (): Promise<Metadata> => pageMetadata({
  title: 'Editorial Policy & Medical Sourcing Standards',
  description:
    'Learn how OneVitiligo produces, verifies, and fact-checks healthcare information. Read our medical review standards, conflict of interest policy, and citation guidelines.',
  path: '/editorial-policy',
});

export default function EditorialPolicyLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}

