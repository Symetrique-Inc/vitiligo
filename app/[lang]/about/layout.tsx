import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo';

export const generateMetadata = (): Promise<Metadata> => pageMetadata({
  title: 'About OneVitiligo — An Initiative by Symetrique',
  description:
    'Who we are, who reviews our content, how we are funded and why we built a vitiligo community for every skin.',
  path: '/about',
});

export default function AboutLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}

