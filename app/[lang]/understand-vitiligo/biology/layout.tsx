import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo';

export const generateMetadata = (): Promise<Metadata> => pageMetadata({
  title: 'How Melanocytes Work in Vitiligo',
  description:
    'See how melanocytes make skin pigment and what changes in vitiligo. An illustrated patient guide to skin biology, melanin and pigment loss.',
  path: '/understand-vitiligo/biology',
});

export default function BiologyLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
