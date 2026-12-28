import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo';
import { PageSchema } from '@/components/PageSchema';
import { PageDateScope } from '@/components/LastUpdated';

export const generateMetadata = (): Promise<Metadata> => pageMetadata({
  title: 'Medical Advisory Board',
  description:
    'How OneVitiligo will choose and check the doctors who review its vitiligo guides, and what we confirm before we name a reviewer.',
  path: '/medical-advisory-board',
});

export default function MedicalAdvisoryBoardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <PageSchema path="/medical-advisory-board" />
      <PageDateScope path="/medical-advisory-board">{children}</PageDateScope>
    </>
  );
}

