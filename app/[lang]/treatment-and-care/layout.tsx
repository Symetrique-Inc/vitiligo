import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo';

export const generateMetadata = (): Promise<Metadata> => pageMetadata({
  title: 'Vitiligo Treatment Options: Creams & UVB',
  description:
    'Compare vitiligo treatment options, including tacrolimus, ruxolitinib, narrowband UVB phototherapy and selected surgery. Understand treatment goals and why there is no guaranteed cure.',
  path: '/treatment-and-care',
});

export default function TreatmentAndCareLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}

