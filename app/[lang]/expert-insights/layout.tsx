import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo';
import { PageSchema } from '@/components/PageSchema';
import { PageDateScope } from '@/components/LastUpdated';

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
  return (
    <>
      <PageSchema path="/expert-insights" />
      <PageDateScope path="/expert-insights">{children}</PageDateScope>
    </>
  );
}

