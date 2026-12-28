import type { Metadata } from 'next';
import '../globals.css';
import { fontClassNames } from '@/lib/fonts';

export const metadata: Metadata = {
  robots: {
    index: false,
    follow: false,
    nocache: true,
    googleBot: {
      index: false,
      follow: false,
      noimageindex: true,
    },
  },
};

// The admin area has its own root layout: the public pages' root layout lives in app/[lang].
export default function AdminRootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${fontClassNames} h-full`} data-scroll-behavior="smooth">
      <body className="min-h-full font-sans antialiased">{children}</body>
    </html>
  );
}

