import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo';
import { PageSchema } from '@/components/PageSchema';
import { PageDateScope } from '@/components/LastUpdated';

export const generateMetadata = (): Promise<Metadata> => pageMetadata({
  title: 'Privacy Policy',
  description:
    'How OneVitiligo handles your information: what we collect, cookies and Google Analytics (only with your permission), who we share with and your rights.',
  path: '/privacy',
});

export default function PrivacyLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <PageSchema path="/privacy" />
      <PageDateScope path="/privacy">{children}</PageDateScope>
    </>
  );
}

