import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo';

export const generateMetadata = (): Promise<Metadata> => pageMetadata({
  title: 'What Is Vitiligo? Symptoms, Causes & Types',
  description:
    'Vitiligo is an autoimmune condition where the skin loses its pigment cells, causing white patches. Learn the symptoms, causes, types and how it is diagnosed.',
  path: '/understand-vitiligo',
});

export default function UnderstandVitiligoLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}

