import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo';
import { PageSchema } from '@/components/PageSchema';
import { PageDateScope } from '@/components/LastUpdated';

export const generateMetadata = (): Promise<Metadata> => pageMetadata({
  title: 'What Causes Vitiligo? Melanocytes Explained',
  description:
    'Vitiligo happens when melanocytes, the cells that make skin pigment, stop working or are destroyed. See how pigment is made and what goes wrong.',
  path: '/understand-vitiligo/biology',
});

export default function BiologyLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <PageSchema path="/understand-vitiligo/biology" />
      <PageDateScope path="/understand-vitiligo/biology">{children}</PageDateScope>
    </>
  );
}
