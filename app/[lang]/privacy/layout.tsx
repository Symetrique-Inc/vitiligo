import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo';
import { PageSchema } from '@/components/PageSchema';
import { PageDateScope } from '@/components/LastUpdated';

export const generateMetadata = (): Promise<Metadata> => pageMetadata({
  title: 'Privacy Policy',
  description:
    'Read the OneVitiligo Privacy Policy. Learn how we handle your personal data, ensure privacy compliance, protect user information, and manage cookies.',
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

