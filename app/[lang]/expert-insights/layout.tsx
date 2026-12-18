import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo';

export const generateMetadata = (): Promise<Metadata> => pageMetadata({
  title: 'Vitiligo Expert Advice & Dermatologist Q&A',
  description:
    'Explore clinician perspectives on vitiligo diagnosis, autoimmune biology and treatment goals, alongside patient perspectives and expert Q&A.',
  path: '/expert-insights',
});

export default function ExpertInsightsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}

