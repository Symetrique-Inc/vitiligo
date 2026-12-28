'use client';

import React, { useState } from 'react';
import Link from '@/components/LocaleLink';
import {
  ChevronDown,
  Stethoscope,
  ExternalLink,
  ThumbsUp,
  ThumbsDown,
  Check,
  Share2,
} from 'lucide-react';
import { FaqItem, FaqCategory, FAQ_CATEGORIES } from '@/data/faqData';
import { useLanguage } from '@/components/LanguageContext';

interface FaqAccordionProps {
  items: FaqItem[];
  openIds: Set<string>;
  onToggle: (id: string) => void;
  activeCategory: string | null;
  isSearchMode?: boolean;
}

export const FaqAccordion: React.FC<FaqAccordionProps> = ({
  items,
  openIds,
  onToggle,
  activeCategory,
  isSearchMode = false,
}) => {
  const { t } = useLanguage();
  const [feedbackState, setFeedbackState] = useState<Record<string, 'helpful' | 'unhelpful'>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleFeedback = (id: string, type: 'helpful' | 'unhelpful') => {
    setFeedbackState((prev) => ({ ...prev, [id]: type }));
  };

  const handleShare = async (item: FaqItem, e: React.MouseEvent) => {
    e.stopPropagation();
    const url = typeof window !== 'undefined' ? `${window.location.origin}/faqs#${item.id}` : '';
    if (navigator.share) {
      try {
        await navigator.share({
          title: item.question,
          url,
        });
      } catch {
        // fallback
        navigator.clipboard.writeText(url);
        setCopiedId(item.id);
        setTimeout(() => setCopiedId(null), 2000);
      }
    } else {
      navigator.clipboard.writeText(url);
      setCopiedId(item.id);
      setTimeout(() => setCopiedId(null), 2000);
    }
  };

  const categoryMap = new Map(FAQ_CATEGORIES.map((c) => [c.id, c]));

  const renderItemCard = (item: FaqItem, showCategoryBadge: boolean) => {
    const isOpen = openIds.has(item.id);
    const feedback = feedbackState[item.id];
    const isCopied = copiedId === item.id;
    const itemCategory = showCategoryBadge ? categoryMap.get(item.category) : undefined;

    // No colour fades on these cards: they slide under the mouse while scrolling, and each fade slows the scroll
    return (
      <div
        key={item.id}
        id={item.id}
        className={`rounded-2xl border overflow-hidden scroll-mt-24 ${
          isOpen
            ? 'bg-white border-[#1D5FE0] shadow-sm ring-1 ring-[#1D5FE0]/15'
            : 'bg-white hover:bg-[#FAFBFD] border-[#DDE5F5] shadow-2xs'
        }`}
      >
        {/* Accordion Header / Trigger */}
        <div className="w-full p-4 sm:p-5 flex items-start justify-between gap-3 group">
          <button
            type="button"
            onClick={() => onToggle(item.id)}
            aria-expanded={isOpen}
            aria-controls={`content-${item.id}`}
            className="flex-1 text-left cursor-pointer"
          >
            {itemCategory && (
              <span className="inline-block text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#EAF2FF] text-[#1D5FE0] mb-1.5">
                {t(itemCategory.title)}
              </span>
            )}
            <span className="block font-semibold text-base sm:text-[17px] text-[#0B1F6B] group-hover:text-[#1D5FE0] leading-snug">
              {t(item.question)}
            </span>
          </button>
          <div className="flex items-center space-x-2 shrink-0 mt-0.5">
            <button
              type="button"
              onClick={(e) => handleShare(item, e)}
              title={t('Share question link')}
              aria-label={t('Share question link')}
              className="p-1 rounded-lg text-[#8C98B2] hover:text-[#1D5FE0] hover:bg-[#EAF2FF] cursor-pointer"
            >
              {isCopied ? (
                <Check className="w-4 h-4 text-[#1FA37A]" />
              ) : (
                <Share2 className="w-4 h-4" />
              )}
            </button>
            <button
              type="button"
              onClick={() => onToggle(item.id)}
              aria-label={isOpen ? t('Collapse answer') : t('Expand answer')}
              className={`w-7 h-7 rounded-full flex items-center justify-center transition-transform cursor-pointer ${
                isOpen
                  ? 'bg-[#1D5FE0] text-white rotate-180'
                  : 'bg-[#F0F4FA] text-[#5B6785] group-hover:bg-[#EAF2FF] group-hover:text-[#1D5FE0]'
              }`}
            >
              <ChevronDown className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Accordion Content Body: always in the HTML (crawlers and answer engines read it); closed answers are hidden. */}
        {(
          <div
            id={`content-${item.id}`}
            hidden={!isOpen}
            className="px-4 sm:px-6 pb-6 pt-2 border-t border-[#F0F4FA] text-sm sm:text-base text-[#1E2A4A] leading-relaxed space-y-3.5 animate-fadeIn"
          >
            {item.answer.map((para, idx) => (
              <p key={idx} className="text-[#334155] leading-relaxed">
                {t(para)}
              </p>
            ))}

            {/* Medical Doctor Advice Callout */}
            {item.medicalAdvice && (
              <div className="mt-4 p-4 rounded-xl bg-[#FFF9F2] border border-[#FEDDC7] flex items-start space-x-3 text-xs sm:text-sm text-[#873200]">
                <div className="w-8 h-8 rounded-lg bg-[#F2884B]/15 text-[#D95B16] flex items-center justify-center shrink-0 mt-0.5">
                  <Stethoscope className="w-4 h-4" />
                </div>
                <div>
                  <span className="font-bold block text-[#B34F18] mb-0.5">
                    {t('Clinical Guidance / See Your Doctor:')}
                  </span>
                  <p className="leading-relaxed">{t(item.medicalAdvice)}</p>
                </div>
              </div>
            )}

            {/* Related Guides Links */}
            {item.relatedLinks && item.relatedLinks.length > 0 && (
              <div className="mt-4 pt-3 border-t border-[#EDF2FA] flex flex-wrap items-center gap-2">
                <span className="text-xs font-semibold text-[#5B6785]">
                  {t('Related guides:')}
                </span>
                {item.relatedLinks.map((link, lIdx) => (
                  <Link
                    key={lIdx}
                    href={link.href}
                    className="inline-flex items-center gap-1 text-xs font-semibold px-3 py-1 rounded-full bg-[#EAF2FF] text-[#1D5FE0] hover:bg-[#1D5FE0] hover:text-white transition-all"
                  >
                    <span>{t(link.label)}</span>
                    <ExternalLink className="w-3 h-3" />
                  </Link>
                ))}
              </div>
            )}

            {/* Helpful Feedback Block */}
            <div className="mt-5 pt-3 border-t border-[#EDF2FA] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-xs text-[#5B6785]">
              <span className="italic">
                {t('For general education only. Ask your doctor about your own skin.')}
              </span>

              <div className="flex items-center space-x-2">
                <span className="font-medium text-[#1E2A4A]">
                  {t('Was this answer helpful?')}
                </span>
                {feedback ? (
                  <span className="text-[#1FA37A] font-semibold inline-flex items-center space-x-1">
                    <Check className="w-3.5 h-3.5" />
                    <span>{t('Thank you for your feedback!')}</span>
                  </span>
                ) : (
                  <div className="inline-flex space-x-1.5">
                    <button
                      type="button"
                      onClick={() => handleFeedback(item.id, 'helpful')}
                      className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-md border border-[#DDE5F5] hover:bg-[#E3F6EF] hover:border-[#1FA37A] text-[#1E2A4A] transition-colors"
                    >
                      <ThumbsUp className="w-3 h-3 text-[#1FA37A]" />
                      <span>{t('Yes')}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleFeedback(item.id, 'unhelpful')}
                      className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-md border border-[#DDE5F5] hover:bg-[#FDE8EE] hover:border-[#E8456B] text-[#1E2A4A] transition-colors"
                    >
                      <ThumbsDown className="w-3 h-3 text-[#E8456B]" />
                      <span>{t('No')}</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    );
  };

  if (isSearchMode) {
    return (
      <div className="space-y-3">
        {items.map((item) => renderItemCard(item, true))}
      </div>
    );
  }

  // Group items by category when browsing without an active search query
  const categoriesToRender: { category: FaqCategory; items: FaqItem[] }[] = [];

  if (activeCategory) {
    const matchedCategory = categoryMap.get(activeCategory);
    if (matchedCategory) {
      categoriesToRender.push({
        category: matchedCategory,
        items,
      });
    }
  } else {
    FAQ_CATEGORIES.forEach((cat) => {
      const catItems = items.filter((i) => i.category === cat.id);
      if (catItems.length > 0) {
        categoriesToRender.push({
          category: cat,
          items: catItems,
        });
      }
    });
  }

  return (
    <div className="space-y-10">
      {categoriesToRender.map(({ category, items: catItems }) => (
        <section key={category.id} className="scroll-mt-24" id={`cat-${category.id}`}>
          {/* Category Header */}
          <div className="border-b-2 border-[#1D5FE0]/20 pb-3 mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-xl sm:text-2xl font-bold font-serif text-[#0B1F6B]">
                {t(category.title)}
              </h2>
              <p className="text-xs sm:text-sm text-[#5B6785] mt-0.5">
                {t(category.shortDescription)}
              </p>
            </div>
            <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-[#EAF2FF] text-[#1D5FE0] shrink-0">
              {catItems.length} {t('Questions')}
            </span>
          </div>

          {/* Accordion Questions List */}
          <div className="space-y-3">
            {catItems.map((item) => renderItemCard(item, false))}
          </div>
        </section>
      ))}
    </div>
  );
};
