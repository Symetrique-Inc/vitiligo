'use client';

import React from 'react';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { FaqCentreClient } from '@/components/faq/FaqCentreClient';

export default function FaqsPage() {
  return (
    <div className="min-h-screen flex flex-col bg-pastel-mesh">
      <Header />
      <FaqCentreClient />
      <Footer />
    </div>
  );
}
