import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo';

export const generateMetadata = (): Promise<Metadata> => pageMetadata({
  title: 'Terms of Use',
  description:
    'Review the terms of use, medical disclaimer, and acceptable usage guidelines for OneVitiligo educational resources.',
  path: '/terms',
});

export default function TermsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}

