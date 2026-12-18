import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo';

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
  return <>{children}</>;
}

