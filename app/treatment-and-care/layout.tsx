import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Vitiligo Treatment Options: Creams & UVB',
  description:
    'Compare vitiligo treatment options, including tacrolimus, ruxolitinib, narrowband UVB phototherapy and selected surgery. Understand treatment goals and why there is no guaranteed cure.',
  alternates: {
    canonical: 'https://www.onevitiligo.com/treatment-and-care',
  },
  openGraph: {
    title: 'Vitiligo Treatment Options: Creams & UVB | OneVitiligo',
    description:
      'Compare vitiligo treatment options, including tacrolimus, ruxolitinib, narrowband UVB phototherapy and selected surgery. Understand treatment goals and why there is no guaranteed cure.',
    url: 'https://www.onevitiligo.com/treatment-and-care',
  },
};

export default function TreatmentAndCareLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}

