import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo';
import { PageSchema } from '@/components/PageSchema';
import { PageDateScope } from '@/components/LastUpdated';

export const generateMetadata = (): Promise<Metadata> => pageMetadata({
  title: 'Vitiligo Stigma, Myths & Facts',
  description:
    'Understand vitiligo myths and facts, including questions about contagion and marriage, and explore patient-centred guidance on stigma and social life.',
  path: '/understand-vitiligo/stigma-and-misconceptions',
});

export default function StigmaLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <PageSchema path="/understand-vitiligo/stigma-and-misconceptions" />
      <PageDateScope path="/understand-vitiligo/stigma-and-misconceptions">{children}</PageDateScope>
    </>
  );
}
