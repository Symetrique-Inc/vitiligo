import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'How Melanocytes Work in Vitiligo',
  description:
    'See how melanocytes make skin pigment and what changes in vitiligo. An illustrated patient guide to skin biology, melanin and pigment loss.',
  alternates: {
    canonical: 'https://www.onevitiligo.com/understand/biology',
  },
  openGraph: {
    title: 'How Melanocytes Work in Vitiligo | OneVitiligo',
    description:
      'See how melanocytes make skin pigment and what changes in vitiligo. An illustrated patient guide to skin biology, melanin and pigment loss.',
    url: 'https://www.onevitiligo.com/understand/biology',
  },
};

export default function BiologyLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
