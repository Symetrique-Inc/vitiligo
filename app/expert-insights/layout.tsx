import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Vitiligo Expert Advice & Dermatologist Q&A',
  description:
    'Explore clinician perspectives on vitiligo diagnosis, autoimmune biology and treatment goals, alongside patient perspectives and expert Q&A.',
  alternates: {
    canonical: 'https://www.onevitiligo.com/expert-insights',
  },
  openGraph: {
    title: 'Vitiligo Expert Advice & Dermatologist Q&A | OneVitiligo',
    description:
      'Explore clinician perspectives on vitiligo diagnosis, autoimmune biology and treatment goals, alongside patient perspectives and expert Q&A.',
    url: 'https://www.onevitiligo.com/expert-insights',
  },
};

export default function ExpertInsightsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}

