'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Check, Copy, ThumbsDown, ThumbsUp } from 'lucide-react';
import { useLanguage } from '@/components/LanguageContext';
import { plainText } from './plainText';

type Rating = 'UP' | 'DOWN';

const BUTTON = 'rounded-lg p-2 hover:bg-[#F6F9FF] hover:text-[#1D5FE0]';

/**
 * Under each answer: copy it, and rate it. A rating is stored with the server's copy of the answer, so
 * it is offered only when there is one. Pressing the same thumb again takes it back.
 */
export function AnswerActions({
  content,
  conversationId,
  messageId,
  canRate,
  rating: initial = null,
  onRated,
}: {
  content: string;
  conversationId: string;
  messageId: string;
  canRate: boolean;
  rating?: Rating | null;
  onRated: (rating: Rating | null) => void;
}) {
  const { t } = useLanguage();
  const [rating, setRating] = useState<Rating | null>(initial);
  const [copied, setCopied] = useState(false);
  const [status, setStatus] = useState('');
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  const copy = async () => {
    clearTimeout(timer.current);
    try {
      await navigator.clipboard.writeText(plainText(content));
      setCopied(true);
      setStatus(t('Copied'));
      timer.current = setTimeout(() => {
        setCopied(false);
        setStatus('');
      }, 2000);
    } catch {
      setStatus(t('Could not copy. Please select the text and copy it.'));
    }
  };

  const rate = async (value: Rating) => {
    clearTimeout(timer.current);
    setCopied(false);
    const before = rating;
    const next = before === value ? null : value;
    setRating(next);
    setStatus('');
    try {
      const res = await fetch('/api/assistant/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ conversationId, messageId, rating: next }),
      });
      if (!res.ok) throw new Error();
      setStatus(next ? t('Thank you for your feedback.') : '');
      onRated(next);
    } catch {
      setRating(before);
      setStatus(t('Your feedback could not be saved.'));
    }
  };

  return (
    <div className="mt-3 flex flex-wrap items-center gap-1 text-xs text-[#5B6785]">
      <button type="button" onClick={() => void copy()} aria-label={t('Copy answer')} title={t('Copy answer')} className={`-ml-2 ${BUTTON}`}>
        {copied ? <Check className="h-4 w-4 text-[#147A5A]" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />}
      </button>
      {canRate && (
        <>
          <span className="ml-1">{t('Was this helpful?')}</span>
          {([['UP', ThumbsUp, 'Yes, helpful'], ['DOWN', ThumbsDown, 'No, not helpful']] as const).map(([value, Icon, label]) => (
            <button
              key={value}
              type="button"
              onClick={() => void rate(value)}
              aria-pressed={rating === value}
              aria-label={t(label)}
              title={t(label)}
              className={`${BUTTON} ${rating === value ? 'text-[#1D5FE0]' : ''}`}
            >
              <Icon className={`h-4 w-4 ${rating === value ? 'fill-current' : ''}`} aria-hidden="true" />
            </button>
          ))}
        </>
      )}
      <span role="status" className="ml-1">{status}</span>
    </div>
  );
}
