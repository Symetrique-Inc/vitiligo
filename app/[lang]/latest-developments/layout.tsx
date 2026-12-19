import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo';
import { PageSchema } from '@/components/PageSchema';
import { PageDateScope } from '@/components/LastUpdated';

export const generateMetadata = (): Promise<Metadata> => pageMetadata({
  title: 'Latest Vitiligo Research & Treatment News',
  description:
    'Evidence-checked updates on vitiligo clinical trials, emerging treatment research, medicines and country-specific approvals, explained for patients.',
  path: '/latest-developments',
});

export default function LatestDevelopmentsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <PageSchema path="/latest-developments" />
      <PageDateScope path="/latest-developments">{children}</PageDateScope>
    </>
  );
}

