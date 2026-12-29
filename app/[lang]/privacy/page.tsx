'use client';

import React from 'react';
import Link from '@/components/LocaleLink';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { useLanguage } from '@/components/LanguageContext';
import { resetConsent } from '@/lib/consent';
import {
  ArrowRight,
  BarChart3,
  Ban,
  Bot,
  Cookie,
  Database,
  Globe2,
  HeartHandshake,
  Lock,
  Mail,
  RefreshCw,
  Share2,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';

/** Change this date whenever the policy text changes. */
const POLICY_UPDATED = { iso: '2026-12-29', shown: '29 December 2026' };

type Section = { id: string; title: string; icon: React.ElementType };

const SECTIONS: Section[] = [
  { id: 'what-we-collect', title: 'What information do we collect?', icon: Database },
  { id: 'assistant', title: 'AI assistant', icon: Bot },
  { id: 'cookies', title: 'Cookies and analytics', icon: Cookie },
  { id: 'why-we-use-it', title: 'Why do we use your information?', icon: BarChart3 },
  { id: 'sharing', title: 'Will we share your information?', icon: Share2 },
  { id: 'protection', title: 'How do we protect your information?', icon: Lock },
  { id: 'your-choices', title: 'What choices do you have?', icon: UserCheck },
  { id: 'international', title: 'Where is your information processed?', icon: Globe2 },
  { id: 'changes', title: 'Changes to this policy', icon: RefreshCw },
  { id: 'contact', title: 'Questions about your privacy?', icon: Mail },
];

export default function PrivacyPage() {
  const { t } = useLanguage();

  const openCookieSettings = () => {
    resetConsent();
    window.location.reload();
  };

  const sectionHeading = (id: string) => {
    const section = SECTIONS.find((s) => s.id === id)!;
    const Icon = section.icon;
    return (
      <h2 className="flex items-center gap-3 text-xl sm:text-2xl font-bold text-[#0B1F6B]">
        <span className="w-10 h-10 rounded-xl bg-[#EAF2FF] flex items-center justify-center shrink-0">
          <Icon className="w-5 h-5 text-[#1D5FE0]" aria-hidden="true" />
        </span>
        {t(section.title)}
      </h2>
    );
  };

  const bullet = (text: string) => (
    <li key={text} className="flex items-start gap-3">
      <span className="mt-2 w-1.5 h-1.5 rounded-full bg-[#1D5FE0] shrink-0" aria-hidden="true" />
      <span>{t(text)}</span>
    </li>
  );

  const body = 'text-sm sm:text-base text-[#1E2A4A] leading-relaxed';

  return (
    <div className="min-h-screen flex flex-col bg-pastel-mesh">
      <Header />

      <Breadcrumbs items={[{ label: t('Privacy Policy') }]} />

      <main className="flex-1 pb-16">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mt-4 lg:grid lg:grid-cols-[minmax(0,56rem)_320px] lg:gap-8 lg:items-start">
          <div className="min-w-0">
          {/* Intro */}
          <section className="bg-white rounded-3xl border border-[#DDE5F5] p-6 sm:p-10 shadow-sm">
            <span className="inline-block text-xs font-bold text-[#1D5FE0] bg-[#EAF2FF] px-3.5 py-1 rounded-full uppercase tracking-wider">
              {t('Legal & Governance')}
            </span>
            <h1 className="mt-4 text-3xl sm:text-5xl font-bold font-serif text-[#0B1F6B]">
              {t('Privacy Policy')}
            </h1>
            <p className="mt-5 text-lg sm:text-xl font-semibold text-[#0B1F6B]">
              {t('Your privacy matters to us')}
            </p>
            <p className="mt-1 text-sm text-[#5B6785]">
              {t('Last updated')}: <time dateTime={POLICY_UPDATED.iso}>{POLICY_UPDATED.shown}</time>
            </p>
            <div className={`mt-3 space-y-3 ${body}`}>
              <p>
                {t(
                  'At OneVitiligo, an initiative by Symetrique, we believe that everyone deserves a safe and supportive space to learn about vitiligo. Your privacy is an important part of that experience.',
                )}
              </p>
              <p>
                {t(
                  'We want you to feel comfortable exploring our website, reading information and accessing resources without worrying about how your personal information is used. This policy explains, in plain language, what we collect, why, and the choices you have.',
                )}
              </p>
            </div>

            {/* Key promises */}
            <ul className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-4">
              {[
                { icon: Ban, title: 'We never sell your data', text: 'Your personal information is not for sale, ever.' },
                { icon: ShieldCheck, title: 'Analytics only with permission', text: 'Google Analytics runs only if you accept additional cookies.' },
                { icon: HeartHandshake, title: 'No advertising', text: 'We show no ads and do not use your data for ad targeting.' },
              ].map(({ icon: Icon, title, text }) => (
                <li key={title} className="rounded-2xl bg-[#F8FAFF] border border-[#DDE5F5] p-5">
                  <Icon className="w-6 h-6 text-[#1D5FE0]" aria-hidden="true" />
                  <p className="mt-3 font-bold text-[#0B1F6B]">{t(title)}</p>
                  <p className="mt-1 text-sm text-[#5B6785] leading-relaxed">{t(text)}</p>
                </li>
              ))}
            </ul>

            {/* Contents */}
            <nav aria-label={t('On this page')} className="mt-8 lg:hidden">
              <p className="text-xs font-bold uppercase tracking-wider text-[#5B6785]">{t('On this page')}</p>
              <ol className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2">
                {SECTIONS.map((s, i) => (
                  <li key={s.id}>
                    <a href={`#${s.id}`} className="text-sm text-[#1D5FE0] hover:text-[#0B1F6B] hover:underline underline-offset-2">
                      {i + 1}. {t(s.title)}
                    </a>
                  </li>
                ))}
              </ol>
            </nav>
          </section>

          {/* Sections */}
          <div className="mt-6 space-y-6">
            <section id="what-we-collect" className="scroll-mt-28 bg-white rounded-3xl border border-[#DDE5F5] p-6 sm:p-10 shadow-sm">
              {sectionHeading('what-we-collect')}
              <div className={`mt-5 space-y-4 ${body}`}>
                <p>
                  <strong className="text-[#0B1F6B]">{t('When you visit the website.')}</strong>{' '}
                  {t(
                    'Like almost every website, our hosting provider automatically records basic technical information, such as your IP address, browser, device type and the pages requested. This is needed to deliver the website and keep it secure.',
                  )}
                </p>
                <p>
                  <strong className="text-[#0B1F6B]">{t('If you allow analytics.')}</strong>{' '}
                  {t(
                    'With your permission, Google Analytics collects information such as your device type, browser, approximate location (country or city), the pages you visit and how long you stay. This helps us understand how people use OneVitiligo and improve it.',
                  )}
                </p>
                <p>
                  <strong className="text-[#0B1F6B]">{t('If you contact us.')}</strong>{' '}
                  {t(
                    'If you choose to contact us, subscribe to updates or share feedback, we collect the information you provide, such as your name, email address and your message.',
                  )}
                </p>
                <p>
                  <strong className="text-[#0B1F6B]">{t('How we keep your messages.')}</strong>{' '}
                  {t(
                    'Messages from our Contact and Partner with Us forms are stored in our website database, where only authorised OneVitiligo administrators can read them. Questions sent through Ask the Expert are stored without your name or contact details. We do not store your IP address with your message. Please do not include private health details you would not want us to hold.',
                  )}
                </p>
                <p>
                  <strong className="text-[#0B1F6B]">{t('Future features.')}</strong>{' '}
                  {t(
                    'If we introduce features that allow you to create a personal profile, record your treatment journey or upload photographs, we will explain what information those features collect and ask for the necessary permission before using it.',
                  )}
                </p>
                <p className="rounded-2xl bg-[#EEF9F3] border border-[#CBEBD9] p-4 text-[#1C5E3B]">
                  {t(
                    'You do not need an account to use OneVitiligo, and we do not ask for health information to read our guides.',
                  )}
                </p>
              </div>
            </section>

            <section id="assistant" className="scroll-mt-28 bg-white rounded-3xl border border-[#DDE5F5] p-6 sm:p-10 shadow-sm">
              {sectionHeading('assistant')}
              <div className={`mt-5 space-y-4 ${body}`}>
                <p>
                  {t('You can chat with our assistant without an account. We do not ask for your name, phone number or email address.')}
                </p>
                <p>
                  {/* Keep "24 months" the same as ASSISTANT_KEEP_MONTHS. */}
                  {t(
                    'When you start a chat, you agree that we keep it, without your name, for up to 24 months to improve our answers and support vitiligo research. A random number in your browser shows us which chats belong together, but not who you are. When you delete a chat, our copy is deleted too.',
                  )}
                </p>
                <p>
                  {t('Google AI writes the answers and Cloudflare keeps bots out. Please do not type personal details in the chat.')}
                </p>
              </div>
            </section>

            <section id="cookies" className="scroll-mt-28 bg-white rounded-3xl border border-[#DDE5F5] p-6 sm:p-10 shadow-sm">
              {sectionHeading('cookies')}
              <div className={`mt-5 space-y-4 ${body}`}>
                <p>
                  {t(
                    'Cookies are small files stored by your browser. When you first visit, we ask whether you accept additional cookies. Nothing optional is loaded until you choose.',
                  )}
                </p>
                <div className="overflow-x-auto rounded-2xl border border-[#DDE5F5]">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-[#F8FAFF] text-[#0B1F6B]">
                      <tr>
                        <th scope="col" className="p-3 sm:p-4 font-bold">{t('Type')}</th>
                        <th scope="col" className="p-3 sm:p-4 font-bold">{t('What it does')}</th>
                        <th scope="col" className="p-3 sm:p-4 font-bold">{t('When it is used')}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#DDE5F5]">
                      <tr>
                        <td className="p-3 sm:p-4 font-semibold text-[#0B1F6B] align-top">{t('Necessary')}</td>
                        <td className="p-3 sm:p-4 align-top">
                          {t('Remembers your choices, such as your cookie decision and preferred language, in your browser.')}
                        </td>
                        <td className="p-3 sm:p-4 align-top">{t('Always, because the site needs it to work.')}</td>
                      </tr>
                      <tr>
                        <td className="p-3 sm:p-4 font-semibold text-[#0B1F6B] align-top">{t('Analytics (Google Analytics)')}</td>
                        <td className="p-3 sm:p-4 align-top">
                          {t('Sets cookies named _ga and _ga_* to count visits and understand which pages are useful.')}
                        </td>
                        <td className="p-3 sm:p-4 align-top">{t('Only if you select "Accept additional cookies".')}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
                <p>
                  {t(
                    'If you reject additional cookies, Google Analytics is not loaded at all and the website works exactly the same. We do not use advertising cookies.',
                  )}
                </p>
                <button
                  type="button"
                  onClick={openCookieSettings}
                  className="inline-flex items-center gap-2 min-h-11 px-5 py-2.5 rounded-full text-sm font-semibold bg-[#1D5FE0] text-white hover:bg-[#0B1F6B] transition-colors"
                >
                  <Cookie className="w-4 h-4" aria-hidden="true" />
                  {t('Change my cookie settings')}
                </button>
                <p className="text-sm text-[#5B6785]">
                  {t('You can also change your choice at any time from "Cookie settings" at the bottom of every page.')}
                </p>
              </div>
            </section>

            <section id="why-we-use-it" className="scroll-mt-28 bg-white rounded-3xl border border-[#DDE5F5] p-6 sm:p-10 shadow-sm">
              {sectionHeading('why-we-use-it')}
              <p className={`mt-5 ${body}`}>{t('We use information to:')}</p>
              <ul className={`mt-3 space-y-2 ${body}`}>
                {[
                  'Operate and improve the OneVitiligo website.',
                  'Respond to your questions and feedback.',
                  'Share updates if you have chosen to receive them.',
                  'Understand which information and resources are useful to visitors.',
                  'Protect the website and maintain its security.',
                ].map(bullet)}
              </ul>
              <p className={`mt-4 ${body}`}>
                {t('We do not use your information for advertising, and we do not make automated decisions about you.')}
              </p>
            </section>

            <section id="sharing" className="scroll-mt-28 bg-white rounded-3xl border border-[#DDE5F5] p-6 sm:p-10 shadow-sm">
              {sectionHeading('sharing')}
              <div className={`mt-5 space-y-4 ${body}`}>
                <p className="font-semibold text-[#0B1F6B]">{t('We do not sell your personal information.')}</p>
                <p>
                  {t(
                    'We use trusted service providers to help operate our website. They may access information only as needed to provide their services and subject to appropriate safeguards:',
                  )}
                </p>
                <ul className="space-y-2">
                  {[
                    'Hostinger: website hosting.',
                    'Google (Google Analytics and Google Tag Manager): website analytics, only if you accept additional cookies.',
                    'Google AI: writes the answers of our AI assistant, only if you use it.',
                    'Cloudflare: keeps bots out of our AI assistant, only if you use it.',
                  ].map(bullet)}
                </ul>
                <p>
                  {t(
                    'We will explain separately if any information is to be used for research or shared with healthcare, academic or industry partners, and we will seek the permissions required by applicable law.',
                  )}
                </p>
                <p>
                  {t('We may also disclose information if the law requires it, for example in response to a valid legal request.')}
                </p>
              </div>
            </section>

            <section id="protection" className="scroll-mt-28 bg-white rounded-3xl border border-[#DDE5F5] p-6 sm:p-10 shadow-sm">
              {sectionHeading('protection')}
              <div className={`mt-5 space-y-4 ${body}`}>
                <p>
                  {t(
                    'We take appropriate steps to protect information against unauthorised access, loss or misuse. The website is served only over a secure, encrypted connection (HTTPS).',
                  )}
                </p>
                <p>
                  {t(
                    'We keep information only for as long as it is needed for the purposes explained to you, or as required by law. Google Analytics data is kept for a limited period and then deleted automatically.',
                  )}
                </p>
              </div>
            </section>

            <section id="your-choices" className="scroll-mt-28 bg-white rounded-3xl border border-[#DDE5F5] p-6 sm:p-10 shadow-sm">
              {sectionHeading('your-choices')}
              <p className={`mt-5 ${body}`}>
                {t(
                  'Depending on where you live and the laws that apply, such as India’s Digital Personal Data Protection Act, 2023 or the GDPR, you may have the right to:',
                )}
              </p>
              <ul className={`mt-3 space-y-2 ${body}`}>
                {[
                  'Access the personal information we hold about you.',
                  'Correct information that is inaccurate or incomplete.',
                  'Request deletion of your personal information.',
                  'Withdraw your consent at any time, including for analytics cookies.',
                  'Raise a concern or complaint about how your information is used, including with your local data protection authority.',
                ].map(bullet)}
              </ul>
              <p className={`mt-4 ${body}`}>
                {t('Withdrawing consent does not affect anything done before you withdrew it.')}
              </p>
            </section>

            <section id="international" className="scroll-mt-28 bg-white rounded-3xl border border-[#DDE5F5] p-6 sm:p-10 shadow-sm">
              {sectionHeading('international')}
              <p className={`mt-5 ${body}`}>
                {t(
                  'OneVitiligo is used by people around the world. Our service providers may process information in countries other than your own. Where this happens, we rely on the safeguards those providers offer to protect your information.',
                )}
              </p>
            </section>

            <section id="changes" className="scroll-mt-28 bg-white rounded-3xl border border-[#DDE5F5] p-6 sm:p-10 shadow-sm">
              {sectionHeading('changes')}
              <p className={`mt-5 ${body}`}>
                {t(
                  'We may update this policy as the website grows, for example when we add new features. The date this policy was last updated is shown at the top of the page. If we make important changes, we will highlight them on the website.',
                )}
              </p>
            </section>

            <section id="contact" className="scroll-mt-28 bg-[#0B1F6B] rounded-3xl p-6 sm:p-10 shadow-sm text-white">
              <h2 className="flex items-center gap-3 text-xl sm:text-2xl font-bold">
                <span className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center shrink-0">
                  <Mail className="w-5 h-5" aria-hidden="true" />
                </span>
                {t('Questions about your privacy?')}
              </h2>
              <p className="mt-5 text-sm sm:text-base leading-relaxed text-white/90">
                {t(
                  'We are here to help. If you have any questions about how your information is handled, or want to make a privacy request, please contact the OneVitiligo team at Symetrique.',
                )}
              </p>
              <Link
                href="/contact"
                className="mt-6 inline-flex items-center gap-2 min-h-11 px-6 py-2.5 rounded-full text-sm font-semibold bg-white text-[#0B1F6B] hover:bg-[#EAF2FF] transition-colors"
              >
                {t('Contact us')}
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </section>
          </div>
          </div>

          {/* Right panel (wide screens): contents and quick actions, stays in view while scrolling */}
          <aside className="hidden lg:block sticky top-24 space-y-3 max-h-[calc(100vh-7rem)] overflow-y-auto pb-1">
            <nav aria-label={t('On this page')} className="bg-white rounded-3xl border border-[#DDE5F5] p-5 shadow-sm">
              <p className="text-xs font-bold uppercase tracking-wider text-[#5B6785]">{t('On this page')}</p>
              <ol className="mt-3 space-y-0.5">
                {SECTIONS.map((s) => {
                  const Icon = s.icon;
                  return (
                    <li key={s.id}>
                      <a
                        href={`#${s.id}`}
                        className="flex items-center gap-2.5 rounded-xl px-2.5 py-1.5 text-sm text-[#1E2A4A] hover:bg-[#EAF2FF] hover:text-[#1D5FE0] transition-colors"
                      >
                        <Icon className="w-4 h-4 text-[#1D5FE0] shrink-0" aria-hidden="true" />
                        {t(s.title)}
                      </a>
                    </li>
                  );
                })}
              </ol>
            </nav>
          
          </aside>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
