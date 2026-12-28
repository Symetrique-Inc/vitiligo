import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo';

export const generateMetadata = async (): Promise<Metadata> => ({
  ...(await pageMetadata({
    title: 'Ask OneVitiligo: Vitiligo Questions Answered',
    description:
      'Ask questions about vitiligo and get answers based on OneVitiligo’s guides, with links to the right pages.',
    path: '/ask',
  })),
  // A chat screen has no content of its own for search engines; keep it out of the index.
  robots: { index: false, follow: true },
});

export default function AskLayout({ children }: { children: React.ReactNode }) {
  return children;
}
