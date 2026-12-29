'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from '@/components/LocaleLink';
import {
  ArrowUp,
  Baby,
  BookOpen,
  HelpCircle,
  History,
  PanelLeft,
  Pill,
  ShieldCheck,
  Square,
  SquarePen,
  Trash2,
  X,
} from 'lucide-react';
import { Header } from '@/components/Header';
import { useLanguage } from '@/components/LanguageContext';
import { AssistantMarkdown } from '@/components/assistant/AssistantMarkdown';
import { AnswerActions } from '@/components/assistant/AnswerActions';
import { AskNotice } from '@/components/assistant/AskNotice';
import {
  type ChatMessage,
  type Conversation,
  deleteSavedCopies,
  newId,
  useConversations,
} from '@/components/assistant/conversations';
import { AssistantError, streamAssistant } from '@/components/assistant/streamAssistant';
import { useAskSession } from '@/components/assistant/useAskSession';
import { ASK_SUGGESTIONS } from '@/lib/assistantSuggestions';

const MAX_CHARS = 1000;

const SUGGESTION_ICONS = [BookOpen, Pill, Baby, HelpCircle];
const SUGGESTIONS = ASK_SUGGESTIONS.map((s, i) => ({ ...s, icon: SUGGESTION_ICONS[i] }));

const QUICK_LINKS = [
  { href: '/faqs', label: 'Browse all FAQs' },
  { href: '/treatment-and-care', label: 'Treatment & care' },
  { href: '/medical-advisory-board', label: 'Medical advisory board' },
  { href: '/editorial-policy', label: 'How we review content' },
];

// Wait between questions (matches ASSISTANT_MIN_GAP_SECONDS on the server), and the growing
// wait after a failed answer when the server does not say how long: 15s, 30s, 60s.
const MIN_GAP_SECONDS = 5;
const CLIENT_TIMEOUT_SECONDS = 60;
const FAILURE_WAITS = [15, 30, 60];

export default function AskPage() {
  const { t, locale } = useLanguage();
  const { conversations, save, remove, clearAll } = useConversations();
  const { info: session, start: startSession, reopen: reopenNotice } = useAskSession();
  const ready = Boolean(session?.ready);

  const [conversationId, setConversationId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [streaming, setStreaming] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [deleteFailed, setDeleteFailed] = useState(false);
  const [cooldownUntil, setCooldownUntil] = useState(0);
  // Set from the clock only when a cooldown starts (reading it during render breaks prerendering).
  const [now, setNow] = useState(0);
  const failuresRef = useRef(0);

  const secondsLeft = Math.max(0, Math.ceil((cooldownUntil - now) / 1000));
  const coolingDown = secondsLeft > 0;

  // Tick once a second while a cooldown runs, to show the countdown.
  useEffect(() => {
    if (cooldownUntil <= Date.now()) return;
    const timer = setInterval(() => {
      const current = Date.now();
      setNow(current);
      if (current >= cooldownUntil) clearInterval(timer);
    }, 250);
    return () => clearInterval(timer);
  }, [cooldownUntil]);

  const startCooldown = useCallback((seconds: number) => {
    const until = Date.now() + seconds * 1000;
    setNow(Date.now());
    setCooldownUntil((current) => Math.max(current, until));
  }, []);

  const abortRef = useRef<AbortController | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  // Keep the newest message in view while an answer streams in.
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: streaming ? 'auto' : 'smooth', block: 'end' });
  }, [messages, streaming]);

  // Stop any answer still streaming if the visitor leaves the page.
  useEffect(() => () => abortRef.current?.abort(), []);

  const stop = useCallback(() => abortRef.current?.abort(), []);

  const startNewConversation = useCallback(() => {
    abortRef.current?.abort();
    setConversationId(null);
    setMessages([]);
    setInput('');
    setSidebarOpen(false);
    inputRef.current?.focus();
  }, []);

  const openConversation = useCallback((conversation: Conversation) => {
    abortRef.current?.abort();
    setConversationId(conversation.id);
    setMessages(conversation.messages);
    setSidebarOpen(false);
  }, []);

  const ask = useCallback(
    async (rawQuestion: string, baseHistory?: ChatMessage[]) => {
      const question = rawQuestion.trim().slice(0, MAX_CHARS);
      if (!question || !ready || streaming || Date.now() < cooldownUntil) return;

      const id = conversationId ?? newId();
      const history = baseHistory ?? messages;
      const userMessage: ChatMessage = { id: newId(), role: 'user', content: question };
      const reply: ChatMessage = { id: newId(), role: 'assistant', content: '', saved: true };
      const title = (history.find((m) => m.role === 'user')?.content ?? question).slice(0, 80);

      setConversationId(id);
      setMessages([...history, userMessage, reply]);
      setInput('');
      setStreaming(true);
      startCooldown(MIN_GAP_SECONDS);

      const controller = new AbortController();
      abortRef.current = controller;
      let answer = '';
      let failure: string | null = null;
      let checkAgain: string | undefined;
      let later = false;
      let waitSeconds = 0;
      // Safety net: if nothing arrives for this long, give up instead of waiting forever.
      // (The server already limits each answer to about 45 seconds.)
      let timedOut = false;
      let watchdog: ReturnType<typeof setTimeout> | undefined;
      const resetWatchdog = () => {
        clearTimeout(watchdog);
        watchdog = setTimeout(() => {
          timedOut = true;
          controller.abort();
        }, CLIENT_TIMEOUT_SECONDS * 1000);
      };
      resetWatchdog();

      try {
        await streamAssistant({
          history,
          question,
          language: locale,
          ids: { conversationId: id, questionId: userMessage.id, answerId: reply.id },
          signal: controller.signal,
          onText: (text) => {
            resetWatchdog();
            answer += text;
            setMessages((current) => current.map((m) => (m.id === reply.id ? { ...m, content: answer } : m)));
          },
        });
      } catch (error) {
        if (error instanceof AssistantError && (error.code === 'verify' || error.code === 'renew')) {
          checkAgain = error.code;
        } else if (controller.signal.aborted && !timedOut) {
          failure = answer ? null : t('Stopped.');
        } else if (timedOut) {
          failure = t('This is taking too long. Please try again after a minute.');
          waitSeconds = FAILURE_WAITS[Math.min(failuresRef.current, FAILURE_WAITS.length - 1)];
          failuresRef.current += 1;
        } else {
          failure =
            error instanceof AssistantError
              ? t(error.message)
              : t('We could not connect. Please check your internet and try again.');
          later = error instanceof AssistantError && error.code === 'later';
          const fallback = FAILURE_WAITS[Math.min(failuresRef.current, FAILURE_WAITS.length - 1)];
          waitSeconds = later ? 0 : (error instanceof AssistantError && error.retryAfter) || fallback;
          failuresRef.current += 1;
        }
      } finally {
        clearTimeout(watchdog);
        if (abortRef.current === controller) abortRef.current = null;
        setStreaming(false);
      }
      if (checkAgain) {
        // The session ended or was used up: show the notice again and keep the question in the box.
        setMessages(history);
        if (!history.length) setConversationId(null);
        setInput(question);
        reopenNotice(checkAgain === 'renew');
        return;
      }
      if (waitSeconds) startCooldown(waitSeconds);
      else if (!failure) failuresRef.current = 0;

      const finalReply: ChatMessage = failure
        ? { ...reply, content: answer ? `${answer}\n\n${failure}` : failure, error: true, saved: false, ...(later && { later }) }
        : { ...reply, content: answer, saved: Boolean(reply.saved && !controller.signal.aborted) };
      const finalMessages = [...history, userMessage, finalReply];
      setMessages((current) => (current.some((m) => m.id === reply.id) ? finalMessages : current));
      save({ id, title, messages: finalMessages, updatedAt: Date.now() });
    },
    [conversationId, cooldownUntil, locale, messages, ready, reopenNotice, save, startCooldown, streaming, t],
  );

  /** Deletes conversations here and, if a copy was kept, on the server. Keeps them if that fails. */
  const deleteConversations = async (list: Conversation[]) => {
    setDeleteFailed(false);
    if (!(await deleteSavedCopies(list))) {
      setDeleteFailed(true);
      return;
    }
    if (list.length === conversations.length) clearAll();
    else list.forEach((c) => remove(c.id));
    if (list.some((c) => c.id === conversationId)) startNewConversation();
  };

  const onRated = (messageId: string, rating: ChatMessage['rating']) => {
    const next = messages.map((m) => (m.id === messageId ? { ...m, rating } : m));
    setMessages(next);
    const current = conversations.find((c) => c.id === conversationId);
    if (current) save({ ...current, messages: next });
  };

  const onSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    void ask(input);
  };

  const onKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      void ask(input);
    }
  };

  const lastUserQuestion = [...messages].reverse().find((m) => m.role === 'user')?.content;
  const isEmpty = messages.length === 0;

  const notice = !session ? (
    <div className="h-14 w-full animate-pulse rounded-2xl bg-white/70" aria-hidden="true" />
  ) : session.available ? (
    <AskNotice siteKey={session.siteKey} onStart={startSession} />
  ) : (
    <p role="status" className="rounded-2xl border border-[#FEDDC7] bg-[#FFF6EE] px-4 py-3 text-sm text-[#1E2A4A]">
      {t('The assistant is not available right now. Please try again after some time.')}
    </p>
  );

  const composer = !ready ? notice : (
    <form onSubmit={onSubmit} className="w-full">
      <div className="flex items-end gap-2 rounded-2xl border border-white bg-white p-2 pl-4 focus-within:border-[#1D5FE0] focus-within:ring-1 focus-within:ring-[#1D5FE0]/10 transition">
        <label htmlFor="ask-input" className="sr-only">{t('Ask a question about vitiligo')}</label>
        <textarea
          id="ask-input"
          ref={inputRef}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={onKeyDown}
          rows={1}
          maxLength={MAX_CHARS}
          placeholder={t('Ask a question about vitiligo…')}
          className="flex-1 resize-none bg-transparent py-2.5 text-[15px] text-[#1E2A4A] placeholder:text-[#8A94B0] max-h-40 [field-sizing:content]"
          // Override the global textarea focus outline and glow; the rounded box shows focus instead.
          style={{ outline: 'none', boxShadow: 'none' }}
        />
        {streaming ? (
          <button
            type="button"
            onClick={stop}
            aria-label={t('Stop answering')}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EAF2FF] text-[#0B1F6B] hover:bg-[#DCE8FF] transition-colors"
          >
            <Square className="h-4 w-4 fill-current" aria-hidden="true" />
          </button>
        ) : (
          <button
            type="submit"
            disabled={!input.trim() || coolingDown}
            aria-label={coolingDown ? `${t('You can send again in')} ${secondsLeft}s` : t('Send question')}
            title={coolingDown ? `${t('You can send again in')} ${secondsLeft}s` : undefined}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#0B1F6B] text-white hover:bg-[#1D5FE0] disabled:bg-[#C9D3EA] disabled:cursor-not-allowed transition-colors"
          >
            {coolingDown ? (
              <span className="text-sm font-semibold tabular-nums" aria-hidden="true">{secondsLeft}</span>
            ) : (
              <ArrowUp className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        )}
      </div>
    </form>
  );

  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="p-3">
        <button
          type="button"
          onClick={startNewConversation}
          className="flex w-full items-center gap-2.5 rounded-xl bg-[#EAF2FF] px-1.5 py-2.5 text-sm font-semibold text-[#0B1F6B] hover:bg-[#DCE8FF] transition-colors"
        >
          <SquarePen className="h-4 w-4" aria-hidden="true" />
          {t('New conversation')}
        </button>
      </div>

      <div className="flex-1 min-h-0 overflow-y-auto px-3">
        <p className="flex items-center gap-1.5 px-1.5 pb-2 pt-3 text-xs font-semibold uppercase tracking-wider text-[#5B6785]">
          <History className="h-3.5 w-3.5" aria-hidden="true" />
          {t('History')}
        </p>
        {conversations.length === 0 ? (
          <p className="px-1.5 text-xs leading-relaxed text-[#8A94B0]">
            {t('Your chats appear here. You can delete them at any time, and our copy is deleted too.')}
          </p>
        ) : (
          <ul className="space-y-0.5">
            {conversations.map((c) => (
              <li key={c.id} className="group relative">
                <button
                  type="button"
                  onClick={() => openConversation(c)}
                  aria-current={c.id === conversationId ? 'true' : undefined}
                  className={`w-full truncate rounded-lg py-2 pl-2.5 pr-8 text-left text-sm transition-colors ${
                    c.id === conversationId ? 'bg-[#F1F5FF] font-medium text-[#0B1F6B]' : 'text-[#1E2A4A] hover:bg-[#F6F9FF]'
                  }`}
                >
                  {c.title}
                </button>
                <button
                  type="button"
                  onClick={() => void deleteConversations([c])}
                  aria-label={t('Delete conversation')}
                  className="absolute right-1 top-1/2 -translate-y-1/2 rounded-md p-1.5 text-[#5B6785] opacity-0 hover:bg-white hover:text-[#E8456B] focus:opacity-100 group-hover:opacity-100 transition"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        )}
        {conversations.length > 0 && (
          <button
            type="button"
            onClick={() => void deleteConversations(conversations)}
            className="mt-3 px-1.5 text-xs font-medium text-[#5B6785] underline underline-offset-2 hover:text-[#E8456B]"
          >
            {t('Clear history')}
          </button>
        )}
        {deleteFailed && (
          <p role="alert" className="mt-3 px-1.5 text-xs font-semibold text-[#B42318]">
            {t('This could not be deleted. Please try again.')}
          </p>
        )}
      </div>

      <nav aria-label={t('Helpful pages')} className="border-t border-[#E5ECF6] p-3">
        <ul className="space-y-0.5">
          {QUICK_LINKS.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                className="block rounded-lg px-2.5 py-2 text-sm text-[#1E2A4A] hover:bg-[#F6F9FF] hover:text-[#1D5FE0] transition-colors"
              >
                {t(link.label)}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );

  return (
    <div className="flex h-dvh flex-col bg-pastel-mesh">
      <Header />

      <div className="relative flex w-full flex-1 min-h-0">
        {/* Sidebar: fixed column on large screens, slide-in drawer on smaller ones */}
        <aside className="hidden w-72 shrink-0 border-r border-[#E5ECF6] bg-white/80 backdrop-blur lg:block">
          {sidebar}
        </aside>
        {sidebarOpen && (
          <div className="fixed inset-0 z-[60] lg:hidden" role="dialog" aria-modal="true" aria-label={t('Conversation history')}>
            <button
              type="button"
              aria-label={t('Close')}
              className="absolute inset-0 bg-[#0B1F6B]/30"
              onClick={() => setSidebarOpen(false)}
            />
            <div className="absolute inset-y-0 left-0 flex w-[85%] max-w-xs flex-col bg-white shadow-2xl">
              <div className="flex justify-end px-2 pt-2">
                <button
                  type="button"
                  onClick={() => setSidebarOpen(false)}
                  aria-label={t('Close')}
                  className="rounded-lg p-2 text-[#5B6785] hover:bg-[#F6F9FF]"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
              <div className="min-h-0 flex-1">{sidebar}</div>
            </div>
          </div>
        )}

        <main className="flex min-w-0 flex-1 flex-col">
          {/* Small-screen toolbar */}
          <div className="flex items-center justify-between px-4 pt-3 lg:hidden">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-sm font-medium text-[#0B1F6B] hover:bg-white"
            >
              <PanelLeft className="h-4 w-4" aria-hidden="true" />
              {t('History')}
            </button>
            {!isEmpty && (
              <button
                type="button"
                onClick={startNewConversation}
                className="flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-sm font-medium text-[#0B1F6B] hover:bg-white"
              >
                <SquarePen className="h-4 w-4" aria-hidden="true" />
                {t('New')}
              </button>
            )}
          </div>

          {isEmpty ? (
            <div className="flex flex-1 flex-col items-center overflow-y-auto px-4 py-10">
              {/* my-auto, not justify-center: that would cut off the top on small screens. */}
              <div className="my-auto w-full max-w-2xl text-center">
                <Image
                  src="/images/onevitiligo-icon.png"
                  alt=""
                  width={72}
                  height={72}
                  className="mx-auto h-16 w-16 sm:h-[72px] sm:w-[72px]"
                  priority
                />
                <h1 className="mt-4 font-serif text-3xl font-bold text-[#0B1F6B] sm:text-5xl">{t('Ask OneVitiligo')}</h1>
                <p className="mx-auto mt-3 max-w-lg text-sm text-[#5B6785] sm:text-base">
                  {t('Questions about vitiligo, treatment or daily life? Get clear answers based on OneVitiligo’s guides.')}
                </p>

                <div className="mt-8">{composer}</div>

                <p className="mt-4 flex items-center justify-center gap-1.5 text-xs font-medium text-[#1FA37A]">
                  <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                  {t('Answers are based on OneVitiligo’s guides and cited sources')}
                </p>

                <div className="mt-6 flex flex-wrap justify-center gap-2">
                  {SUGGESTIONS.map(({ icon: Icon, label, question }) => (
                    <button
                      key={label}
                      type="button"
                      onClick={() => void ask(t(question))}
                      disabled={!ready || coolingDown}
                      className="flex items-center gap-2 rounded-full border border-[#DDE5F5] bg-white px-4 py-2 text-sm font-medium text-[#0B1F6B] hover:border-[#1D5FE0] hover:text-[#1D5FE0] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                      <Icon className="h-4 w-4 text-[#1D5FE0]" aria-hidden="true" />
                      {t(label)}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="flex-1 overflow-y-auto px-4 py-6" aria-live="polite" aria-busy={streaming}>
              <div className="mx-auto w-full max-w-3xl space-y-6">
                {messages.map((m, index) =>
                  m.role === 'user' ? (
                    <div key={m.id} className="flex justify-end">
                      <div className="max-w-[85%] whitespace-pre-wrap rounded-2xl rounded-br-md bg-[#0B1F6B] px-4 py-3 text-[15px] text-white">
                        {m.content}
                      </div>
                    </div>
                  ) : (
                    <div key={m.id} className="flex gap-3">
                      <Image
                        src="/images/onevitiligo-icon.png"
                        alt=""
                        width={32}
                        height={32}
                        className="mt-1 h-8 w-8 shrink-0 rounded-full bg-white ring-1 ring-[#E5ECF6]"
                      />
                      <div
                        className={`min-w-0 flex-1 rounded-2xl rounded-tl-md border px-4 py-3 text-[15px] text-[#1E2A4A] ${
                          m.error ? 'border-[#FEDDC7] bg-[#FFF6EE]' : 'border-[#E5ECF6] bg-white'
                        }`}
                      >
                        {m.content ? (
                          <AssistantMarkdown text={m.content} />
                        ) : (
                          <span className="flex items-center gap-1 py-1.5" aria-label={t('Thinking')}>
                            {[0, 150, 300].map((delay) => (
                              <span
                                key={delay}
                                className="h-2 w-2 animate-bounce rounded-full bg-[#1D5FE0]/60"
                                style={{ animationDelay: `${delay}ms` }}
                              />
                            ))}
                          </span>
                        )}
                        {m.content && !m.error && conversationId && !(streaming && index === messages.length - 1) && (
                          <AnswerActions
                            content={m.content}
                            canRate={Boolean(m.saved)}
                            conversationId={conversationId}
                            messageId={m.id}
                            rating={m.rating}
                            onRated={(rating) => onRated(m.id, rating)}
                          />
                        )}
                        {m.error && !m.later && index === messages.length - 1 && lastUserQuestion && !streaming && (
                          <button
                            type="button"
                            onClick={() => void ask(lastUserQuestion, messages.slice(0, -2))}
                            disabled={!ready || coolingDown}
                            className="mt-3 rounded-lg bg-white px-3 py-1.5 text-sm font-semibold text-[#0B1F6B] ring-1 ring-[#DDE5F5] hover:ring-[#1D5FE0] disabled:cursor-not-allowed disabled:text-[#8A94B0] disabled:hover:ring-[#DDE5F5]"
                          >
                            {coolingDown ? `${t('Try again in')} ${secondsLeft}s` : t('Try again')}
                          </button>
                        )}
                      </div>
                    </div>
                  ),
                )}
                <div ref={bottomRef} />
              </div>
            </div>
          )}

          <div className={`px-4 pb-4 ${isEmpty ? '' : 'pt-2'}`}>
            <div className="mx-auto w-full max-w-3xl">
              {!isEmpty && composer}
              <p className="mt-2 text-center text-[11px] italic leading-snug text-[#5B6785]">
                {t('OneVitiligo provides general educational information. Always consult a qualified dermatologist about your individual condition and treatment.')}
              </p>
              {ready && (
                <p className="mt-1 text-center text-[11px] leading-snug text-[#5B6785]">
                  {t('Chats are kept without your name.')}{' '}
                  <Link href="/privacy#assistant" className="font-medium text-[#1D5FE0] underline underline-offset-2">
                    {t('Privacy policy')}
                  </Link>
                </p>
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
