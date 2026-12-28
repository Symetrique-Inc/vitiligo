'use client';

import React from 'react';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { ShieldCheck, Award, Stethoscope, BookCheck } from 'lucide-react';
import Link from '@/components/LocaleLink';

export default function MedicalAdvisoryBoardPage() {
  return (
    <div className="min-h-screen flex flex-col bg-pastel-mesh">
      <Header />

      <Breadcrumbs items={[{ label: 'Medical Advisory Board' }]} />

      <main className="flex-1 pb-16">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
          {/* Hero Header */}
          <section className="bg-white rounded-3xl border border-[#DDE5F5] p-6 sm:p-10 shadow-xs mt-4 mb-8">
            <div className="max-w-3xl space-y-4">
              <span className="inline-flex items-center space-x-1.5 text-xs font-bold text-[#1D5FE0] uppercase tracking-wider bg-[#EAF2FF] px-3 py-1 rounded-full">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Clinical Governance</span>
              </span>
              <h1 className="text-3xl sm:text-4xl font-bold font-serif text-[#0B1F6B] leading-tight">
                Our Medical Advisory Board
              </h1>
              <p className="text-base text-[#5B6785] leading-relaxed">
                We have not confirmed the members of our medical advisory board yet, so our guides do not
                carry a medical review. This page explains what we will check before we name anyone here.
              </p>
            </div>
          </section>

          {/* Standards & Process */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
            <div className="bg-white rounded-2xl border border-[#DDE5F5] p-6 shadow-xs">
              <div className="w-10 h-10 rounded-xl bg-[#1D5FE0]/10 flex items-center justify-center text-[#1D5FE0] mb-4">
                <Award className="w-5 h-5" />
              </div>
              <h2 className="text-lg font-bold text-[#0B1F6B] mb-2">Credentials We Will Check</h2>
              <p className="text-sm text-[#5B6785] leading-relaxed">
                Before we list a doctor, we will confirm their medical registration, their training in dermatology and their agreement to be named, and link to a public profile you can check yourself.
              </p>
            </div>

            <div className="bg-white rounded-2xl border border-[#DDE5F5] p-6 shadow-xs">
              <div className="w-10 h-10 rounded-xl bg-[#1FA37A]/10 flex items-center justify-center text-[#1FA37A] mb-4">
                <Stethoscope className="w-5 h-5" />
              </div>
              <h2 className="text-lg font-bold text-[#0B1F6B] mb-2">Sources You Can Open</h2>
              <p className="text-sm text-[#5B6785] leading-relaxed">
                Our treatment guide links to sources such as the NHS, the FDA, the European Medicines Agency and the International Vitiligo Task Force, so you can read the original guidance.
              </p>
            </div>

            <div className="bg-white rounded-2xl border border-[#DDE5F5] p-6 shadow-xs">
              <div className="w-10 h-10 rounded-xl bg-[#7C5CE0]/10 flex items-center justify-center text-[#7C5CE0] mb-4">
                <BookCheck className="w-5 h-5" />
              </div>
              <h2 className="text-lg font-bold text-[#0B1F6B] mb-2">Dates on Every Guide</h2>
              <p className="text-sm text-[#5B6785] leading-relaxed">
                Each guide shows when it was last updated. Once a doctor has reviewed a guide, it will also show who reviewed it and on what date.
              </p>
            </div>
          </div>

          {/* Board Members Section */}
          <section className="bg-white rounded-3xl border border-[#DDE5F5] p-6 sm:p-10 shadow-xs mb-12">
            <h2 className="text-2xl font-bold font-serif text-[#0B1F6B] mb-6">
              Advisory Board & Clinical Reviewers
            </h2>
            <p className="text-sm sm:text-base text-[#475569] leading-relaxed max-w-3xl">
              No members are listed yet. We will publish names here only after we have checked them.
              Until then, please use our guides to prepare questions, and talk to your own dermatologist
              about diagnosis and treatment.
            </p>

            <div className="mt-8 p-4 bg-[#F8FAFC] rounded-xl border border-[#E2E8F0] text-xs text-[#64748B] flex items-start space-x-3">
              <ShieldCheck className="w-4 h-4 text-[#1D5FE0] shrink-0 mt-0.5" />
              <p>
                <strong>Editorial independence:</strong> We do not accept sponsored content or pharmaceutical advertising. Read our full{' '}
                <Link href="/editorial-policy" className="text-[#1D5FE0] underline hover:text-[#0B1F6B]">
                  Editorial Policy
                </Link>.
              </p>
            </div>
          </section>
        </div>
      </main>

      <Footer />
    </div>
  );
}

