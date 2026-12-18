import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo';

export const generateMetadata = (): Promise<Metadata> => pageMetadata({
  title: 'Share Your Vitiligo Story',
  description:
    'Help others on their vitiligo journey by sharing your lived experiences, diagnosis story, and practical insights.',
  path: '/share',
});

export default function ShareLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}

