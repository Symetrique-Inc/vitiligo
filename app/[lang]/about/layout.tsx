import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo';
import { PageSchema } from '@/components/PageSchema';
import { PageDateScope } from '@/components/LastUpdated';

export const generateMetadata = (): Promise<Metadata> => pageMetadata({
  title: 'About OneVitiligo — An Initiative by Symetrique',
  description:
    'About OneVitiligo, a Symetrique initiative: who we are, how we are funded and why we built a plain-language vitiligo resource for every skin tone.',
  path: '/about',
});

export default function AboutLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <PageSchema path="/about" />
      <PageDateScope path="/about">{children}</PageDateScope>
    </>
  );
}

