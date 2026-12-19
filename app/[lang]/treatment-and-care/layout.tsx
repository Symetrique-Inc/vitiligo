import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo';
import { PageSchema } from '@/components/PageSchema';
import { PageDateScope } from '@/components/LastUpdated';

export const generateMetadata = (): Promise<Metadata> => pageMetadata({
  title: 'Vitiligo Treatment: Creams, UVB Light & Surgery',
  description:
    'Is vitiligo curable? Compare treatments, including steroid and tacrolimus creams, ruxolitinib, narrowband UVB light therapy and surgery.',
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

