import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo';
import { PageSchema } from '@/components/PageSchema';
import { PageDateScope } from '@/components/LastUpdated';

export const generateMetadata = (): Promise<Metadata> => pageMetadata({
  title: 'Terms of Use',
  description:
    'Terms of use for OneVitiligo: the medical disclaimer, how you may use our vitiligo information, and the limits of health information found online.',
  path: '/terms',
});

export default function TermsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <PageSchema path="/terms" />
      <PageDateScope path="/terms">{children}</PageDateScope>
    </>
  );
}

