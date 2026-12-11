import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'What Is Vitiligo? Causes, Types & Diagnosis',
  description:
    'Learn about vitiligo causes, symptoms, autoimmune and thyroid connections, diagnosis, and segmental vs non-segmental types in this patient education guide.',
  alternates: {
    canonical: 'https://www.onevitiligo.com/understand-vitiligo',
  },
  openGraph: {
    title: 'What Is Vitiligo? Causes, Types & Diagnosis | OneVitiligo',
    description:
      'Learn about vitiligo causes, symptoms, autoimmune and thyroid connections, diagnosis, and segmental vs non-segmental types in this patient education guide.',
    url: 'https://www.onevitiligo.com/understand-vitiligo',
  },
};

export default function UnderstandVitiligoLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}

