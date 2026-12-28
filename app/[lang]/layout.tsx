import type { Metadata, Viewport } from "next";
import { lang } from "next/root-params";
import { notFound } from "next/navigation";
import "../globals.css";
import { LocaleProvider } from "@/components/LocaleProvider";
import { CookieBanner } from "@/components/CookieBanner";
import { JsonLd } from "@/components/JsonLd";
import { GoogleTagManager } from "@/components/GoogleTagManager";
import { AskAiButton } from "@/components/assistant/AskAiButton";
import { fontClassNames } from "@/lib/fonts";
import { URL_LOCALES, isUrlLocale } from "@/lib/i18n";
import { translateStatic } from "@/lib/i18nServer";

// One prebuilt copy of every page per URL language: /treatment-and-care (en) and /hi/treatment-and-care.
export function generateStaticParams() {
  return URL_LOCALES.map((l) => ({ lang: l }));
}

export const metadata: Metadata = {
  metadataBase: new URL('https://www.onevitiligo.com'),
  verification: {
    google: '4tylO3T9LJE9qyRU2_40PAlq7HmBkO50QjCilomH_qg',
  },
  title: {
    default: "Vitiligo Information & Support | OneVitiligo",
    template: "%s | OneVitiligo",
  },
  description: "Trusted, plain-language vitiligo information, real experiences and practical support for every stage — for you, your child or someone you love.",
  authors: [{ name: "OneVitiligo" }],
  openGraph: {
    title: "Vitiligo Information & Support | OneVitiligo",
    description: "Trusted, plain-language vitiligo information, real experiences and practical support for every stage — for you, your child or someone you love.",
    url: "https://www.onevitiligo.com",
    siteName: "OneVitiligo",
    images: [
      {
        url: "/images/hero-panoramic.jpg",
        width: 1200,
        height: 630,
        alt: "A diverse group of people of different ages and skin tones living with vitiligo.",
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Vitiligo Information & Support | OneVitiligo",
    description: "Trusted, plain-language vitiligo information, real experiences and practical support for every stage — for you, your child or someone you love.",
    images: ["/images/hero-panoramic.jpg"],
  },
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: 'any' },
      { url: '/icon.png', type: 'image/png', sizes: '512x512' },
    ],
    shortcut: '/favicon.ico',
    apple: [
      { url: '/apple-icon.png', sizes: '180x180', type: 'image/png' },
    ],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const raw = await lang();
  // Any other first segment (e.g. /fr/...) is a 404 rather than an untranslated copy.
  if (!isUrlLocale(raw)) notFound();
  const locale = raw;
  return (
    <html
      lang={locale}
      className={`${fontClassNames} h-full scroll-smooth`}
      data-scroll-behavior="smooth" // new pages open at the top at once; links inside a page still glide
    >
      <body className="min-h-full flex flex-col font-sans bg-pastel-mesh text-[#1E2A4A] antialiased">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:px-4 focus:py-2 focus:bg-[#0B1F6B] focus:text-white focus:rounded-lg focus:shadow-lg focus:outline-none"
        >
          {translateStatic('Skip to main content', locale)}
        </a>
        <LocaleProvider key={locale} urlLocale={locale}>
          <JsonLd />
          <GoogleTagManager />
          <div id="main-content" className="flex-1 flex flex-col">
            {children}
          </div>
          <AskAiButton />
          <CookieBanner />
        </LocaleProvider>
      </body>
    </html>
  );
}
