import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo';
import { PageSchema } from '@/components/PageSchema';
import { PageDateScope } from '@/components/LastUpdated';

export const generateMetadata = (): Promise<Metadata> => pageMetadata({
  title: 'How Melanocytes Work in Vitiligo',
  description:
    'See how melanocytes make skin pigment and what changes in vitiligo. An illustrated patient guide to skin biology, melanin and pigment loss.',
  path: '/understand-vitiligo/biology',
});

export default function BiologyLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <PageSchema path="/understand-vitiligo/biology" />
      <PageDateScope path="/understand-vitiligo/biology">{children}</PageDateScope>
    </>
  );
}
