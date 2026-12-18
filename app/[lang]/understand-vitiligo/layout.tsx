import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo';

export const generateMetadata = (): Promise<Metadata> => pageMetadata({
  title: 'What Is Vitiligo? Causes, Types & Diagnosis',
  description:
    'Learn about vitiligo causes, symptoms, autoimmune and thyroid connections, diagnosis, and segmental vs non-segmental types in this patient education guide.',
  path: '/understand-vitiligo',
});

export default function UnderstandVitiligoLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}

