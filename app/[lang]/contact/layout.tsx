import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo';
import { PageSchema } from '@/components/PageSchema';
import { PageDateScope } from '@/components/LastUpdated';

export const generateMetadata = (): Promise<Metadata> => pageMetadata({
  title: 'Contact OneVitiligo & Community Support',
  description:
    'Get in touch with the OneVitiligo team. Reach out for clinical inquiries, editorial feedback, community partnerships, or technical support.',
  path: '/contact',
});

export default function ContactLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <PageSchema path="/contact" />
      <PageDateScope path="/contact">{children}</PageDateScope>
    </>
  );
}

