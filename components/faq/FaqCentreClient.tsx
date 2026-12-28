'use client';

import React, { useState, useMemo, useCallback, useEffect } from 'react';
import { FAQ_ITEMS, FAQ_POPULAR_IDS, FAQ_CATEGORIES, FAQ_MERGED_IDS } from '@/data/faqData';
import { searchFaqItems } from '@/lib/faqSearch';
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
  const [searchCategoryFilter, setSearchCategoryFilter] = useState<string | null>(null);
  const [openIds, setOpenIds] = useState<Set<string>>(() => {
    // Default open first popular question
    return new Set(['faq-2-2']);
  });

  // Links such as /faqs#faq-8-6 open that question; merged questions open the one they became.
  useEffect(() => {
    const openFromHash = () => {
      const hash = window.location.hash.slice(1);
      const id = FAQ_MERGED_IDS[hash] ?? hash;
      if (!FAQ_ITEMS.some((item) => item.id === id)) return;
      setSearchQuery('');
      setActiveCategory(null);
      setOpenIds((prev) => new Set(prev).add(id));
      setTimeout(() => document.getElementById(id)?.scrollIntoView({ block: 'start' }), 60);
    };
    const first = setTimeout(openFromHash, 0);
    window.addEventListener('hashchange', openFromHash);
    return () => {
      clearTimeout(first);
      window.removeEventListener('hashchange', openFromHash);
    };
  }, []);

  const isSearching = Boolean(searchQuery.trim());

  // Calculate question count per category (full catalog)
  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    FAQ_CATEGORIES.forEach((cat) => {
      counts[cat.id] = FAQ_ITEMS.filter((item) => item.category === cat.id).length;
    });
    return counts;
  }, []);

  // Ranked search results across all categories
  const searchResults = useMemo(() => {
    if (!searchQuery.trim()) return FAQ_ITEMS;
    return searchFaqItems(FAQ_ITEMS, searchQuery, t, FAQ_CATEGORIES);
  }, [searchQuery, t]);

  // Category breakdown inside active search results for optional sub-filtering
  const searchResultCategoryCounts = useMemo(() => {
    if (!isSearching) return [];
    const counts = new Map<string, number>();
    searchResults.forEach((item) => {
      counts.set(item.category, (counts.get(item.category) || 0) + 1);
    });
    return FAQ_CATEGORIES.filter((cat) => (counts.get(cat.id) || 0) > 0).map((cat) => ({
      category: cat,
      count: counts.get(cat.id) || 0,
    }));
  }, [isSearching, searchResults]);

  // Final items displayed in accordion
  const filteredItems = useMemo(() => {
    if (isSearching) {
      if (searchCategoryFilter) {
        return searchResults.filter((item) => item.category === searchCategoryFilter);
      }
      return searchResults;
    }

    if (activeCategory) {
      return FAQ_ITEMS.filter((item) => item.category === activeCategory);
    }

    return FAQ_ITEMS;
  }, [isSearching, searchResults, searchCategoryFilter, activeCategory]);

  // Popular questions for Section C (only show when not searching)
  const popularItems = useMemo(() => {
    if (isSearching) return [];
    return FAQ_ITEMS.filter((item) => FAQ_POPULAR_IDS.includes(item.id));
  }, [isSearching]);

  const scrollToResults = useCallback(() => {
    setTimeout(() => {
      const el = document.getElementById('faq-results');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 60);
  }, []);

  // Update search query while typing
  const handleSearchQueryChange = (query: string) => {
    setSearchQuery(query);
    setSearchCategoryFilter(null);
  };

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

  // Jump to specific question from popular list
  const handleSelectQuestion = (questionId: string) => {
    const targetItem = FAQ_ITEMS.find((item) => item.id === questionId);
    if (targetItem) {
      if (activeCategory && activeCategory !== targetItem.category) {
        setActiveCategory(null);
      }
      setOpenIds((prev) => new Set(prev).add(questionId));

      setTimeout(() => {
        const el = document.getElementById(questionId);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }, 50);
    }
  };

  // Select suggestion from hero Popular searches chips
  const handleSelectSuggestion = (term: string) => {
    setSearchQuery(term);
    setActiveCategory(null);
    setSearchCategoryFilter(null);

    const matches = searchFaqItems(FAQ_ITEMS, term, t, FAQ_CATEGORIES);
    if (matches.length > 0) {
      setOpenIds((prev) => new Set(prev).add(matches[0].id));
    }
    scrollToResults();
  };

  // Press Enter or click Search button
  const handleSearchSubmit = () => {
    if (!searchQuery.trim()) return;
    setActiveCategory(null);
    setSearchCategoryFilter(null);

    const matches = searchFaqItems(FAQ_ITEMS, searchQuery, t, FAQ_CATEGORIES);
    if (matches.length > 0) {
      setOpenIds((prev) => new Set(prev).add(matches[0].id));
    }
    scrollToResults();
  };

  // Clear search
  const handleClearSearch = () => {
    setSearchQuery('');
    setActiveCategory(null);
    setSearchCategoryFilter(null);
  };

  const activeCategoryObj = activeCategory
    ? FAQ_CATEGORIES.find((c) => c.id === activeCategory)
    : undefined;

  return (
    <>
      <Breadcrumbs items={[{ label: t('Patient FAQs') }]} />

      {/* Hero with search */}
      <main className="flex-1 w-full">
      <FaqHero
        searchQuery={searchQuery}
        setSearchQuery={handleSearchQueryChange}
        onSelectSuggestion={handleSelectSuggestion}
        onSearchSubmit={handleSearchSubmit}
        resultCount={searchResults.length}
        onJumpToResults={scrollToResults}
      />

      <div className="flex-1 max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 w-full pb-16">
        {/* Category Navigation (Hidden during active text search for clarity) */}
        {!isSearching && (
          <FaqCategoryNav
            activeCategory={activeCategory}
            onSelectCategory={(catId) => {
              setActiveCategory(catId);
              if (catId) {
                scrollToResults();
              }
            }}
            categoryCounts={categoryCounts}
            totalCount={FAQ_ITEMS.length}
          />
        )}

        {/* Popular Questions Section (Hidden during active text search or specific category filter) */}
        {!isSearching && !activeCategory && (
          <FaqPopularSection
            popularItems={popularItems}
            onSelectQuestion={handleSelectQuestion}
          />
        )}

        {/* Results Anchor & Active Filter / Search Summary */}
        <div id="faq-results" className="scroll-mt-24">
          {isSearching && (
            <div className="mb-6 bg-white px-4 py-3.5 rounded-2xl border border-[#DDE5F5] shadow-2xs space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-sm text-[#1E2A4A]">
                  {t('Showing')} <strong>{filteredItems.length}</strong>{' '}
                  {filteredItems.length === 1 ? t('matching result for') : t('matching results for')}{' '}
                  <span className="font-semibold text-[#1D5FE0]">&ldquo;{searchQuery.trim()}&rdquo;</span>
                </span>
                <button
                  type="button"
                  onClick={handleClearSearch}
                  className="text-xs font-semibold text-[#1D5FE0] hover:underline cursor-pointer"
                >
                  {t('Clear search')}
                </button>
              </div>

              {/* Optional Topic Refinement Pills when results span multiple categories */}
              {searchResultCategoryCounts.length > 1 && (
                <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-[#EDF2FA]">
                  <span className="text-[11px] font-semibold text-[#5B6785] mr-1">
                    {t('Refine by topic:')}
                  </span>
                  <button
                    type="button"
                    onClick={() => setSearchCategoryFilter(null)}
                    className={`px-2.5 py-1 rounded-full text-[11px] font-semibold transition-all cursor-pointer border ${
                      searchCategoryFilter === null
                        ? 'bg-[#0B1F6B] text-white border-[#0B1F6B]'
                        : 'bg-[#F8FAFD] text-[#5B6785] border-[#DDE5F5] hover:border-[#1D5FE0] hover:text-[#1D5FE0]'
                    }`}
                  >
                    {t('All')} ({searchResults.length})
                  </button>
                  {searchResultCategoryCounts.map(({ category, count }) => (
                    <button
                      key={category.id}
                      type="button"
                      onClick={() =>
                        setSearchCategoryFilter(
                          searchCategoryFilter === category.id ? null : category.id,
                        )
                      }
                      className={`px-2.5 py-1 rounded-full text-[11px] font-semibold transition-all cursor-pointer border ${
                        searchCategoryFilter === category.id
                          ? 'bg-[#1D5FE0] text-white border-[#1D5FE0]'
                          : 'bg-[#F8FAFD] text-[#1E2A4A] border-[#DDE5F5] hover:bg-[#EAF2FF] hover:border-[#1D5FE0]/40 hover:text-[#1D5FE0]'
                      }`}
                    >
                      {t(category.title)} ({count})
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {!isSearching && activeCategoryObj && (
            <div className="mb-6 flex flex-wrap items-center justify-between gap-2 bg-white px-4 py-3 rounded-xl border border-[#DDE5F5]">
              <span className="text-sm text-[#1E2A4A]">
                {t('Filtered by topic:')}{' '}
                <strong className="text-[#0B1F6B]">{t(activeCategoryObj.title)}</strong>{' '}
                <span className="text-[#5B6785]">({filteredItems.length})</span>
              </span>
              <button
                type="button"
                onClick={() => setActiveCategory(null)}
                className="text-xs font-semibold text-[#1D5FE0] hover:underline cursor-pointer"
              >
                {t('Show all categories')}
              </button>
            </div>
          )}

          {/* Accordion Questions List or No Results */}
          {filteredItems.length > 0 ? (
            <FaqAccordion
              items={filteredItems}
              openIds={openIds}
              onToggle={handleToggle}
              activeCategory={isSearching ? null : activeCategory}
              isSearchMode={isSearching}
            />
          ) : (
            <FaqNoResults
              searchQuery={searchQuery}
              onClear={handleClearSearch}
              onSelectCategory={(catId) => {
                setActiveCategory(catId);
                setSearchQuery('');
                setSearchCategoryFilter(null);
              }}
            />
          )}
        </div>

        {/* Section F: More Help */}
        <FaqMoreHelp />

        {/* Section G: Medical Disclaimer */}
        <FaqDisclaimer />
      </div>
      </main>
    </>
  );
};
