import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo';
import { PageSchema } from '@/components/PageSchema';
import { PageDateScope } from '@/components/LastUpdated';

export const generateMetadata = (): Promise<Metadata> => pageMetadata({
  title: 'Share Your Vitiligo Story',
  description:
    'Share your vitiligo story to help others around the world: your diagnosis, treatment experiences and what has helped you live well with vitiligo.',
  path: '/share',
});

export default function ShareLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <PageSchema path="/share" />
      <PageDateScope path="/share">{children}</PageDateScope>
    </>
  );
}

