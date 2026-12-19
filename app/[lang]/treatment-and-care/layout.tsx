import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo';
import { PageSchema } from '@/components/PageSchema';
import { PageDateScope } from '@/components/LastUpdated';

export const generateMetadata = (): Promise<Metadata> => pageMetadata({
  title: 'Vitiligo Treatment Options: Creams & UVB',
  description:
    'Compare vitiligo treatments: tacrolimus, ruxolitinib cream, narrowband UVB and surgery. What each option involves and why there is no guaranteed cure.',
  path: '/treatment-and-care',
});

export default function TreatmentAndCareLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <PageSchema path="/treatment-and-care" />
      <PageDateScope path="/treatment-and-care">{children}</PageDateScope>
    </>
  );
}

