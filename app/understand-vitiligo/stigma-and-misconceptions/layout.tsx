import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Vitiligo Stigma, Myths & Facts',
  description:
    'Understand vitiligo myths and facts, including questions about contagion and marriage, and explore patient-centred guidance on stigma and social life.',
  alternates: {
    canonical: 'https://www.onevitiligo.com/understand-vitiligo/stigma-and-misconceptions',
  },
  openGraph: {
    title: 'Vitiligo Stigma, Myths & Facts | OneVitiligo',
    description:
      'Understand vitiligo myths and facts, including questions about contagion and marriage, and explore patient-centred guidance on stigma and social life.',
    url: 'https://www.onevitiligo.com/understand-vitiligo/stigma-and-misconceptions',
  },
};

export default function StigmaLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
