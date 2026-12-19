import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo';
import { PageSchema } from '@/components/PageSchema';
import { PageDateScope } from '@/components/LastUpdated';

export const generateMetadata = (): Promise<Metadata> => pageMetadata({
  title: 'Editorial Policy & Medical Sourcing Standards',
  description:
    'How OneVitiligo researches, sources and fact-checks its vitiligo information, including our citation rules and conflict-of-interest policy.',
  path: '/editorial-policy',
});

export default function EditorialPolicyLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <PageSchema path="/editorial-policy" />
      <PageDateScope path="/editorial-policy">{children}</PageDateScope>
    </>
  );
}

