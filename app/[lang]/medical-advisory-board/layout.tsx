import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo';
import { PageSchema } from '@/components/PageSchema';
import { PageDateScope } from '@/components/LastUpdated';

export const generateMetadata = (): Promise<Metadata> => pageMetadata({
  title: 'Medical Advisory Board & Clinical Reviewers',
  description:
    'Meet the dermatologists, clinical researchers, and medical experts who guide and verify educational content at OneVitiligo.',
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

