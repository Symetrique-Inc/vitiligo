import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo';

export const generateMetadata = (): Promise<Metadata> => pageMetadata({
  title: 'Living with Vitiligo: Daily Life & Sun Care',
  description:
    'Patient guidance on living with vitiligo, including daily skin care, sun protection, relationships, confidence and emotional wellbeing.',
  path: '/living-with-vitiligo',
});

export default function LivingWithVitiligoLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}

