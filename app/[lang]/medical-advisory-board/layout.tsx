import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo';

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
  return <>{children}</>;
}

