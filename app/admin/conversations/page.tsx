'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { Bot, Download, MessagesSquare, ThumbsDown, ThumbsUp, Trash2, User, X } from 'lucide-react';
import { AdminHeader } from '@/components/admin/AdminHeader';
import { plainText } from '@/components/assistant/plainText';

interface ChatRow {
  id: string;
  visitorId: string | null;
  visitorChats: number;
  language: string;
  /** The first questions, in the visitor's exact words. */
  asked: { text: string; suggested: boolean }[];
  questions: number;
  up: number;
  down: number;
  createdAt: string;
  updatedAt: string;
}

interface ListResponse {
  items: ChatRow[];
  total: number;
  questions: number;
  visitors: number;
  page: number;
  pages: number;
}

interface Message {
  id: string;
  role: 'USER' | 'ASSISTANT';
  content: string;
  createdAt: string;
  rating: 'UP' | 'DOWN' | null;
}

const RANGES = [
  { value: '24h', label: 'Last 24 hours' },
  { value: '7d', label: 'Last 7 days' },
  { value: '30d', label: 'Last month' },
  { value: '90d', label: 'Last 3 months' },
  { value: 'all', label: 'All conversations' },
] as const;

const zone = { timeZone: 'Asia/Kolkata' } as const;
const when = new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium', timeStyle: 'short', ...zone });
const dayOf = new Intl.DateTimeFormat('en-IN', { dateStyle: 'full', ...zone });
const timeOf = new Intl.DateTimeFormat('en-IN', { timeStyle: 'short', ...zone });
const visitorName = (id: string | null) => (id ? `Visitor ${id.slice(0, 6).toUpperCase()}` : 'Unknown visitor');
const count = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;

const actionClass =
  'inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#DDE5F5] bg-white text-xs font-semibold text-[#0B1F6B] hover:bg-[#EAF2FF] transition-colors disabled:opacity-50';

function signIn() {
  window.location.assign('/admin/login?redirect=/admin/conversations');
}

export default function AdminConversationsPage() {
  const [range, setRange] = useState<(typeof RANGES)[number]['value']>('7d');
  const [visitor, setVisitor] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [data, setData] = useState<ListResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [openId, setOpenId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[] | null>(null);

  const filter = new URLSearchParams({ range, ...(visitor && { visitor }) }).toString();

  const load = useCallback(async () => {
    try {
      const res = await fetch(`/api/admin/conversations?${filter}&page=${page}`);
      if (res.status === 401) return signIn();
      const body = await res.json();
      if (!res.ok) throw new Error(body.error);
      setData(body);
      setError(null);
    } catch (e) {
      setError(e instanceof Error && e.message ? e.message : 'Conversations could not be loaded.');
    }
  }, [filter, page]);

  useEffect(() => {
    const run = async () => {
      await load();
    };
    void run();
  }, [load]);

  const show = (next: { range?: typeof range; visitor?: string | null }) => {
    if (next.range) setRange(next.range);
    if (next.visitor !== undefined) setVisitor(next.visitor);
    setPage(1);
    setOpenId(null);
  };

  const toggle = async (id: string) => {
    if (openId === id) return setOpenId(null);
    setOpenId(id);
    setMessages(null);
    try {
      const res = await fetch(`/api/admin/conversations?id=${encodeURIComponent(id)}`);
      if (res.status === 401) return signIn();
      const body = await res.json();
      if (!res.ok) throw new Error(body.error);
      setMessages(body.messages);
      setError(null);
    } catch {
      setOpenId(null);
      setError('This conversation could not be opened. Please refresh and try again.');
    }
  };

  const remove = async (id: string) => {
    if (!confirm('Delete this conversation permanently? It cannot be restored.')) return;
    const res = await fetch(`/api/admin/conversations?id=${encodeURIComponent(id)}`, { method: 'DELETE' }).catch(() => null);
    if (!res?.ok) return setError('The conversation could not be deleted. Please try again.');
    setOpenId(null);
    await load();
  };

  return (
    <>
      <AdminHeader title="AI Conversations" subtitle="What visitors ask, in their exact words. “Question button” means they tapped a ready-made question." onRefresh={load} showPublish={false} />

      <main className="p-6 sm:p-8 space-y-5 max-w-[1200px] w-full mx-auto">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by last activity">
            {RANGES.map((r) => (
              <button
                key={r.value}
                type="button"
                aria-pressed={range === r.value}
                onClick={() => show({ range: r.value })}
                className={`px-4 py-2 rounded-full text-xs font-semibold border transition-colors ${
                  range === r.value ? 'bg-[#0B1F6B] text-white border-[#0B1F6B]' : 'bg-white text-[#0B1F6B] border-[#DDE5F5] hover:bg-[#EAF2FF]'
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>
          {data && data.total > 0 && (
            <a
              href={`/api/admin/conversations/export?${filter}`}
              download
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#1D5FE0] text-white text-xs font-semibold hover:bg-[#0B1F6B] transition-colors"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" /> Export {data.total === 1 ? 'this one' : `these ${data.total}`} (CSV)
            </a>
          )}
        </div>

        {visitor && (
          <p className="flex items-center gap-2 text-xs text-[#0B1F6B]">
            Showing only <strong>{visitorName(visitor)}</strong>
            <button type="button" className={actionClass} onClick={() => show({ visitor: null })}>
              <X className="w-3.5 h-3.5" aria-hidden="true" /> Show everyone
            </button>
          </p>
        )}

        {data && (
          <dl className="grid grid-cols-3 gap-3">
            {[
              ['Conversations', data.total],
              ['Questions', data.questions],
              ['Visitors', data.visitors],
            ].map(([label, value]) => (
              <div key={label} className="bg-white rounded-2xl border border-[#DDE5F5] p-4">
                <dt className="text-xs text-[#5B6785]">{label}</dt>
                <dd className="text-2xl font-bold text-[#0B1F6B]">{value}</dd>
              </div>
            ))}
          </dl>
        )}

        {error && (
          <p role="alert" className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-sm text-rose-800">
            {error}
          </p>
        )}
        {!data && !error && <p className="p-10 text-center text-sm text-[#5B6785]">Loading conversations…</p>}
        {data && data.items.length === 0 && (
          <p className="p-10 text-center text-sm text-[#5B6785] bg-white rounded-3xl border border-[#DDE5F5]">No conversations in this period.</p>
        )}

        {data && data.items.length > 0 && (
          <ul className="space-y-3">
            {data.items.map((item) => {
              const open = openId === item.id;
              return (
                <li key={item.id} className="bg-white rounded-2xl border border-[#DDE5F5] shadow-2xs">
                  <button type="button" onClick={() => void toggle(item.id)} aria-expanded={open} className="w-full text-left p-4 sm:p-5 flex items-start gap-4 rounded-2xl hover:bg-[#FAFCFF]">
                    <span className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 bg-[#EAF2FF] text-[#1D5FE0]">
                      <MessagesSquare className="w-5 h-5" aria-hidden="true" />
                    </span>
                    <span className="flex-1 min-w-0">
                      <span className="block space-y-1">
                        {item.asked.map((q, i) => (
                          <span key={i} className="flex items-start gap-2 text-sm font-semibold text-[#0B1F6B]">
                            {item.questions > 1 && <span className="shrink-0 tabular-nums text-[#5B6785]">{i + 1}.</span>}
                            <span className="min-w-0 break-words line-clamp-2">{q.text}</span>
                            {q.suggested && (
                              <span className="mt-0.5 shrink-0 rounded-full bg-[#EAF2FF] px-2 py-0.5 text-[10px] font-semibold text-[#1D5FE0]">
                                Question button
                              </span>
                            )}
                          </span>
                        ))}
                        {item.questions > item.asked.length && (
                          <span className="block text-xs text-[#5B6785]">+ {item.questions - item.asked.length} more. Open the chat to see all.</span>
                        )}
                      </span>
                      <span className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#5B6785]">
                        <span className="font-semibold text-[#1E2A4A]">{visitorName(item.visitorId)}</span>
                        <span>{count(item.questions, 'question')}</span>
                        <span>{item.language.toUpperCase()}</span>
                        {item.up > 0 && (
                          <span className="inline-flex items-center gap-1 text-[#1D5FE0]">
                            <ThumbsUp className="w-3.5 h-3.5 fill-current" aria-label="Helpful" /> {item.up}
                          </span>
                        )}
                        {item.down > 0 && (
                          <span className="inline-flex items-center gap-1 text-[#B34F18]">
                            <ThumbsDown className="w-3.5 h-3.5 fill-current" aria-label="Not helpful" /> {item.down}
                          </span>
                        )}
                      </span>
                    </span>
                    <span className="text-xs text-[#5B6785] shrink-0 hidden sm:block text-right">
                      Last active
                      <br />
                      {when.format(new Date(item.updatedAt))}
                    </span>
                  </button>

                  {open && (
                    <div className="px-4 pb-5 sm:px-5 space-y-4 border-t border-[#EEF3FB] pt-4">
                      <div className="flex flex-wrap items-center gap-2">
                        <a href={`/api/admin/conversations/export?id=${encodeURIComponent(item.id)}`} download className={actionClass}>
                          <Download className="w-3.5 h-3.5" aria-hidden="true" /> Export this conversation
                        </a>
                        {item.visitorId && item.visitorId !== visitor && item.visitorChats > 1 && (
                          <button type="button" className={actionClass} onClick={() => show({ range: 'all', visitor: item.visitorId })}>
                            <User className="w-3.5 h-3.5" aria-hidden="true" /> All {item.visitorChats} chats of this visitor
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => void remove(item.id)}
                          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-rose-200 bg-white text-xs font-semibold text-rose-700 hover:bg-rose-50 transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" /> Delete
                        </button>
                      </div>

                      {!messages && <p className="text-sm text-[#5B6785]">Loading…</p>}
                      {messages && (
                        <ol className="space-y-3">
                          {messages.map((m, i) => {
                            const at = new Date(m.createdAt);
                            const newDay = i === 0 || dayOf.format(at) !== dayOf.format(new Date(messages[i - 1].createdAt));
                            const asked = m.role === 'USER';
                            return (
                              <li key={m.id}>
                                {newDay && (
                                  <p className="my-3 flex items-center gap-3 text-[11px] font-semibold text-[#5B6785] before:h-px before:flex-1 before:bg-[#DDE5F5] after:h-px after:flex-1 after:bg-[#DDE5F5]">
                                    {dayOf.format(at)}
                                  </p>
                                )}
                                <div className={`flex ${asked ? 'justify-end' : 'justify-start'}`}>
                                  <div className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm ${asked ? 'bg-[#0B1F6B] text-white' : 'bg-[#F8FAFF] border border-[#DDE5F5]'}`}>
                                    <p className={`mb-1 flex items-center gap-1.5 text-[11px] font-semibold ${asked ? 'text-[#C9D8FF]' : 'text-[#5B6785]'}`}>
                                      {asked ? <User className="w-3 h-3" aria-hidden="true" /> : <Bot className="w-3 h-3" aria-hidden="true" />}
                                      {asked ? 'Visitor' : 'AI assistant'} · {timeOf.format(at)}
                                      {m.rating === 'UP' && <ThumbsUp className="w-3.5 h-3.5 fill-current text-[#1D5FE0]" aria-label="Rated helpful" />}
                                      {m.rating === 'DOWN' && <ThumbsDown className="w-3.5 h-3.5 fill-current text-[#B34F18]" aria-label="Rated not helpful" />}
                                    </p>
                                    <p className="whitespace-pre-wrap break-words leading-relaxed">{asked ? m.content : plainText(m.content)}</p>
                                  </div>
                                </div>
                              </li>
                            );
                          })}
                        </ol>
                      )}
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}

        {data && data.pages > 1 && (
          <div className="flex items-center justify-center gap-3 text-xs">
            <button type="button" className={actionClass} disabled={page <= 1} onClick={() => setPage(page - 1)}>
              Newer
            </button>
            <span>
              Page {data.page} of {data.pages}
            </span>
            <button type="button" className={actionClass} disabled={page >= data.pages} onClick={() => setPage(page + 1)}>
              Older
            </button>
          </div>
        )}
      </main>
    </>
  );
}
