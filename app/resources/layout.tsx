import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Vitiligo Support & Mental Health Resources',
  description:
    'Find practical guidance for living with vitiligo, mental health support resources and tips for choosing a dermatologist.',
  alternates: {
    canonical: 'https://www.onevitiligo.com/resources',
  },
  openGraph: {
    title: 'Vitiligo Support & Mental Health Resources | OneVitiligo',
    description:
      'Find practical guidance for living with vitiligo, mental health support resources and tips for choosing a dermatologist.',
    url: 'https://www.onevitiligo.com/resources',
  },
};

export default function ResourcesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}

