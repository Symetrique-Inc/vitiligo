import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { LandingHero } from '@/components/landing/LandingHero';
import { LandingFactBand } from '@/components/landing/LandingFactBand';
import { LandingJourneyCards } from '@/components/landing/LandingJourneyCards';
import { LandingSupportPanel } from '@/components/landing/LandingSupportPanel';
import { LandingAbout } from '@/components/landing/LandingAbout';
import { WebMcpTools } from '@/components/WebMcpTools';

export const generateMetadata = (): Promise<Metadata> => pageMetadata({
  title: 'OneVitiligo: Vitiligo Symptoms, Causes, Treatment & Support',
  description:
    'Vitiligo is a long-term condition where white patches appear on the skin. OneVitiligo explains symptoms, causes, treatment and daily support in plain words.',
  path: '/',
  image: { url: '/images/hero-panoramic.jpg', width: 1200, height: 630, alt: 'OneVitiligo - Living with vitiligo community' },
});

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col bg-pastel-mesh">
      <WebMcpTools />
      {/* Existing Original Header (Untouched with all nav tabs, search, lang switcher, mobile menu) */}
      <Header />

      <main id="main-content" className="flex-1 home-page">
        {/* Section 1: Hero with Arch Framed Image */}
        <LandingHero />

        {/* Section 2: Full-width Lancet Fact Band */}
        <LandingFactBand />

        {/* Section 3: Your Starting Point (6-column grid with 5 Journey Cards) */}
        <LandingJourneyCards />

        {/* Section 4: Support Panel */}
        <LandingSupportPanel />

        {/* Section 5: About Section */}
        <LandingAbout />
      </main>

      {/* Existing Original Footer (Untouched with all 3 columns, disclaimer, copyright, back-to-top) */}
      <Footer />
    </div>
  );
}
