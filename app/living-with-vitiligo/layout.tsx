import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Living with Vitiligo: Daily Life & Sun Care',
  description:
    'Patient guidance on living with vitiligo, including daily skin care, sun protection, relationships, confidence and emotional wellbeing.',
  alternates: {
    canonical: 'https://www.onevitiligo.com/living-with-vitiligo',
  },
  openGraph: {
    title: 'Living with Vitiligo: Daily Life & Sun Care | OneVitiligo',
    description:
      'Patient guidance on living with vitiligo, including daily skin care, sun protection, relationships, confidence and emotional wellbeing.',
    url: 'https://www.onevitiligo.com/living-with-vitiligo',
  },
};

export default function LivingWithVitiligoLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}

