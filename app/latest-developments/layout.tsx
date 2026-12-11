import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Latest Vitiligo Research & Treatment News',
  description:
    'Evidence-checked updates on vitiligo clinical trials, emerging treatment research, medicines and country-specific approvals, explained for patients.',
  alternates: {
    canonical: 'https://www.onevitiligo.com/latest-developments',
  },
  openGraph: {
    title: 'Latest Vitiligo Research & Treatment News | OneVitiligo',
    description:
      'Evidence-checked updates on vitiligo clinical trials, emerging treatment research, medicines and country-specific approvals, explained for patients.',
    url: 'https://www.onevitiligo.com/latest-developments',
  },
};

export default function LatestDevelopmentsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}

