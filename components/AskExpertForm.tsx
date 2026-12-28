'use client';

import React, { useState } from 'react';
import { HelpCircle, Send, CheckCircle2, ShieldCheck } from 'lucide-react';
import { expertInsightsContent } from '@/content/siteContent';
import { useLanguage } from '@/components/LanguageContext';
import { EnquiryError, useEnquiry } from '@/components/useEnquiry';

export const AskExpertForm: React.FC = () => {
  const { t } = useLanguage();
  const [question, setQuestion] = useState('');
  const [category, setCategory] = useState('General Question');
  const [consent, setConsent] = useState(false);
  const enquiry = useEnquiry();
  const maxLength = 500;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!question.trim() || !consent) return;
    void enquiry.send({ type: 'EXPERT_QUESTION', subject: category, message: question });
  };

  const handleReset = () => {
    setQuestion('');
    setConsent(false);
    enquiry.reset();
  };

  return (
    <div className="bg-white rounded-3xl border border-[#DDE5F5] p-6 sm:p-10 shadow-sm" id="ask">
      <div className="max-w-3xl">
        <div className="flex items-center space-x-2 text-[#B34F18] mb-2">
          <HelpCircle className="w-5 h-5" />
          <span className="text-xs font-bold uppercase tracking-wider">
            {t('Anonymous Q&A')}
          </span>
        </div>
        <h2 className="text-2xl sm:text-3xl font-bold font-serif text-[#0B1F6B]">
          {t(expertInsightsContent.askExpert.title)}
        </h2>
        <p className="text-sm sm:text-base text-[#5B6785] mt-2 leading-relaxed">
          {t(expertInsightsContent.askExpert.intro)}
        </p>

        {/* Medical disclaimer note */}
        <div className="mt-4 p-4 rounded-2xl bg-[#FFF6EE] border border-[#FEDDC7] text-xs text-[#B34F18] leading-relaxed flex items-start space-x-2.5">
          <ShieldCheck className="w-4 h-4 text-[#B34F18] shrink-0 mt-0.5" />
          <span>{t(expertInsightsContent.askExpert.disclaimer)}</span>
        </div>

        {enquiry.state === 'sent' ? (
          <div role="status" className="mt-8 p-6 rounded-2xl bg-[#E3F6EF] border border-[#BCEBD7] text-center space-y-3 animate-fadeIn">
            <div className="w-12 h-12 rounded-full bg-[#1FA37A] text-white flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-lg text-[#0B1F6B]">
              {t('Question Submitted Anonymously')}
            </h3>
            <p className="text-sm text-[#147053] max-w-md mx-auto leading-relaxed">
              {t(
                'Thank you. Your question has been saved without your name or contact details, so we cannot reply to you personally. Common questions may be answered on this website.',
              )}
            </p>
            <button
              onClick={handleReset}
              className="mt-2 text-xs font-bold text-[#1D5FE0] hover:underline"
            >
              {t('Ask another question')}
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="relative mt-6 space-y-5">
            {enquiry.trap}
            <div>
              <label htmlFor="category" className="block text-xs font-bold text-[#0B1F6B] uppercase tracking-wider mb-2">
                {t('Topic Category')}
              </label>
              <select
                id="category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm text-[#1E2A4A] focus:outline-none focus:border-[#F2884B] bg-[#F8FAFF]"
              >
                <option value="General Question">{t('General Question')}</option>
                <option value="Treatment & Care">{t('Treatment & Care')}</option>
                <option value="Daily Living & Coping">{t('Daily Living & Coping')}</option>
                <option value="Research & Clinical Trials">{t('Research & Clinical Trials')}</option>
              </select>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <label htmlFor="question" className="block text-xs font-bold text-[#0B1F6B] uppercase tracking-wider">
                  {t('Your Question')}
                </label>
                <span className="text-[11px] text-[#5B6785]">
                  {maxLength - question.length} {t('characters left')}
                </span>
              </div>
              <textarea
                id="question"
                rows={4}
                required
                maxLength={maxLength}
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder={t(
                  'Type your question here (e.g. How do new topical treatments compare to phototherapy?)...',
                )}
                className="w-full px-4 py-3 rounded-2xl border border-gray-200 text-sm text-[#1E2A4A] placeholder-gray-400 focus:outline-none focus:border-[#F2884B] bg-[#F8FAFF] leading-relaxed resize-none"
              />
            </div>

            <div className="flex items-start space-x-3">
              <input
                type="checkbox"
                id="anonymous-consent"
                required
                checked={consent}
                onChange={(e) => setConsent(e.target.checked)}
                className="mt-1 w-4 h-4 rounded text-[#0B1F6B] border-gray-300 focus:ring-[#0B1F6B]"
              />
              <label htmlFor="anonymous-consent" className="text-xs text-[#5B6785] leading-relaxed cursor-pointer">
                {t(
                  'I understand that this service is for educational information only, does not replace a clinical consultation, and no personal medical advice can be provided.',
                )}
              </label>
            </div>

            <EnquiryError state={enquiry.state} />
            <button
              type="submit"
              disabled={!consent || !question.trim() || enquiry.state === 'sending'}
              className="inline-flex items-center space-x-2 px-6 py-3 rounded-full text-xs sm:text-sm font-bold bg-[#0B1F6B] text-white hover:bg-[#1D5FE0] disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors shadow-sm"
            >
              <Send className="w-4 h-4" />
              <span>{enquiry.state === 'sending' ? t('Sending…') : t(expertInsightsContent.askExpert.cta)}</span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
