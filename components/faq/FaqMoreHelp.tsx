'use client';

import React from 'react';
import Link from '@/components/LocaleLink';
import { BookOpen, Pill, Heart, Users, ArrowRight } from 'lucide-react';
import { useLanguage } from '@/components/LanguageContext';

export const FaqMoreHelp: React.FC = () => {
  const { t } = useLanguage();

  const cards = [
    {
      title: 'Understand Vitiligo',
      desc: 'Learn about skin biology, melanocytes, and why pigment stops.',
      href: '/understand-vitiligo',
      icon: BookOpen,
      color: 'text-[#1D5FE0]',
      bg: 'bg-[#EAF2FF]',
    },
    {
      title: 'Explore Treatment & Care',
      desc: 'Compare topical creams, phototherapy, and surgical options.',
      href: '/treatment-and-care',
      icon: Pill,
      color: 'text-[#1FA37A]',
      bg: 'bg-[#E3F6EF]',
    },
    {
      title: 'Living with Vitiligo',
      desc: 'Practical guidance for sun care, emotional health, and daily life.',
      href: '/living-with-vitiligo',
      icon: Heart,
      color: 'text-[#7C5CE0]',
      bg: 'bg-[#EFEAFF]',
    },
    {
      title: 'Explore Patient Resources',
      desc: 'Download doctor checklists and connect with global support networks.',
      href: '/resources',
      icon: Users,
      color: 'text-[#F2884B]',
      bg: 'bg-[#FFEDE3]',
    },
  ];

  return (
    <section className="bg-gradient-to-br from-white to-[#F6F9FF] rounded-3xl border border-[#DDE5F5] p-6 sm:p-10 shadow-xs mt-14 mb-8">
      <div className="max-w-2xl mb-8">
        <span className="text-xs font-bold text-[#7C5CE0] uppercase tracking-wider block mb-2">
          {t('Continued Support')}
        </span>
        <h2 className="text-2xl sm:text-3xl font-bold font-serif text-[#0B1F6B] mb-3">
          {t('Still have questions?')}
        </h2>
        <p className="text-sm sm:text-base text-[#5B6785] leading-relaxed">
          {t(
            "Every person's experience with vitiligo is different. Explore our detailed guides and resources or prepare your questions for your next dermatologist visit.",
          )}
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((card, idx) => {
          const Icon = card.icon;
          return (
            <Link
              key={idx}
              href={card.href}
              className="p-5 rounded-2xl bg-white border border-[#E2EAF8] hover:border-[#1D5FE0] hover:shadow-md transition-all group flex flex-col justify-between"
            >
              <div>
                <div
                  className={`w-10 h-10 rounded-xl ${card.bg} ${card.color} flex items-center justify-center mb-3`}
                >
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-[#0B1F6B] group-hover:text-[#1D5FE0] transition-colors text-base mb-1">
                  {t(card.title)}
                </h3>
                <p className="text-xs text-[#5B6785] leading-relaxed">
                  {t(card.desc)}
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-[#F0F4FA] flex items-center justify-between text-xs font-semibold text-[#1D5FE0]">
                <span>{t('Read Guide')}</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
};
