'use client';

import React, { useState, useMemo } from 'react';
import { FAQ_ITEMS, FAQ_POPULAR_IDS, FAQ_CATEGORIES } from '@/data/faqData';
import { FaqHero } from './FaqHero';
import { FaqCategoryNav } from './FaqCategoryNav';
import { FaqPopularSection } from './FaqPopularSection';
import { FaqAccordion } from './FaqAccordion';
import { FaqNoResults } from './FaqNoResults';
import { FaqMoreHelp } from './FaqMoreHelp';
import { FaqDisclaimer } from './FaqDisclaimer';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { useLanguage } from '@/components/LanguageContext';

export const FaqCentreClient: React.FC = () => {
  const { t } = useLanguage();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [openIds, setOpenIds] = useState<Set<string>>(() => {
    // Default open first popular question
    return new Set(['faq-2-2']);
  });

  // Calculate question count per category
  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    FAQ_CATEGORIES.forEach((cat) => {
      counts[cat.id] = FAQ_ITEMS.filter((item) => item.category === cat.id).length;
    });
    return counts;
  }, []);

  // Filter items based on activeCategory and searchQuery
  const filteredItems = useMemo(() => {
    let result = FAQ_ITEMS;

    // Apply category filter if active
    if (activeCategory) {
      result = result.filter((item) => item.category === activeCategory);
    }

    // Apply real-time search filter if query is present
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      result = result.filter((item) => {
        const matchesQuestion = item.question.toLowerCase().includes(q);
        const matchesAnswer = item.answer.some((p) => p.toLowerCase().includes(q));
        const matchesKeywords = item.keywords.some((k) => k.toLowerCase().includes(q));
        const matchesAdvice = item.medicalAdvice ? item.medicalAdvice.toLowerCase().includes(q) : false;
        return matchesQuestion || matchesAnswer || matchesKeywords || matchesAdvice;
      });
    }

    return result;
  }, [activeCategory, searchQuery]);

  // Popular questions for Section C (only show when not searching)
  const popularItems = useMemo(() => {
    if (searchQuery.trim()) return [];
    return FAQ_ITEMS.filter((item) => FAQ_POPULAR_IDS.includes(item.id));
  }, [searchQuery]);

  // Toggle single or multiple open questions
  const handleToggle = (id: string) => {
    setOpenIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  // Jump to specific question from popular list or search
  const handleSelectQuestion = (questionId: string) => {
    const targetItem = FAQ_ITEMS.find((item) => item.id === questionId);
    if (targetItem) {
      if (activeCategory && activeCategory !== targetItem.category) {
        setActiveCategory(null);
      }
      setOpenIds((prev) => new Set(prev).add(questionId));

      // Smooth scroll to question element
      setTimeout(() => {
        const el = document.getElementById(questionId);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }, 50);
    }
  };

  // Select suggestion from hero chips
  const handleSelectSuggestion = (term: string) => {
    setSearchQuery(term);
    setActiveCategory(null);
  };

  // Clear search
  const handleClearSearch = () => {
    setSearchQuery('');
    setActiveCategory(null);
  };

  return (
    <>
      <Breadcrumbs items={[{ label: t('Patient FAQs') }]} />

      {/* Hero with search */}
      <FaqHero
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        onSelectSuggestion={handleSelectSuggestion}
      />

      <main className="flex-1 max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 w-full pb-16">
        {/* Category Navigation (Hidden during active text search for clarity) */}
        {!searchQuery.trim() && (
          <FaqCategoryNav
            activeCategory={activeCategory}
            onSelectCategory={setActiveCategory}
            categoryCounts={categoryCounts}
            totalCount={FAQ_ITEMS.length}
          />
        )}

        {/* Popular Questions Section (Hidden during active text search or specific category filter) */}
        {!searchQuery.trim() && !activeCategory && (
          <FaqPopularSection
            popularItems={popularItems}
            onSelectQuestion={handleSelectQuestion}
          />
        )}

        {/* Filter / Search summary if searching */}
        {searchQuery.trim() && (
          <div className="mb-6 flex items-center justify-between bg-white px-4 py-3 rounded-xl border border-[#DDE5F5]">
            <span className="text-sm text-[#1E2A4A]">
              {t('Showing')} <strong>{filteredItems.length}</strong> {t('matching results for')}{' '}
              <span className="text-[#1D5FE0]">"{searchQuery}"</span>
            </span>
            <button
              type="button"
              onClick={handleClearSearch}
              className="text-xs font-semibold text-[#1D5FE0] hover:underline"
            >
              {t('Clear search')}
            </button>
          </div>
        )}

        {/* Accordion Questions List or No Results */}
        {filteredItems.length > 0 ? (
          <FaqAccordion
            items={filteredItems}
            openIds={openIds}
            onToggle={handleToggle}
            activeCategory={searchQuery.trim() ? null : activeCategory}
          />
        ) : (
          <FaqNoResults
            searchQuery={searchQuery}
            onClear={handleClearSearch}
            onSelectCategory={(catId) => {
              setActiveCategory(catId);
              setSearchQuery('');
            }}
          />
        )}

        {/* Section F: More Help */}
        <FaqMoreHelp />

        {/* Section G: Medical Disclaimer */}
        <FaqDisclaimer />
      </main>
    </>
  );
};
