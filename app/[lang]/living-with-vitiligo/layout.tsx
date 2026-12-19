import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo';
import { PageSchema } from '@/components/PageSchema';
import { PageDateScope } from '@/components/LastUpdated';

export const generateMetadata = (): Promise<Metadata> => pageMetadata({
  title: 'Living with Vitiligo: Sun Care, Makeup & Coping',
  description:
    'Living with vitiligo: practical help with skin and sun care, camouflage makeup, confidence, relationships and emotional wellbeing.',
  path: '/living-with-vitiligo',
});

export default function LivingWithVitiligoLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <PageSchema path="/living-with-vitiligo" />
      <PageDateScope path="/living-with-vitiligo">{children}</PageDateScope>
    </>
  );
}

