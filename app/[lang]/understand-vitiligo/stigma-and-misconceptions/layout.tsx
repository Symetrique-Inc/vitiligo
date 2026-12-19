import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo';
import { PageSchema } from '@/components/PageSchema';
import { PageDateScope } from '@/components/LastUpdated';

export const generateMetadata = (): Promise<Metadata> => pageMetadata({
  title: 'Vitiligo Myths & Facts: Is It Contagious?',
  description:
    'Vitiligo is not contagious and is not caused by food. Get the facts behind common myths, plus guidance on stigma, marriage and social life.',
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
