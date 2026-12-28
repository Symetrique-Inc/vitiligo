'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { Archive, ArchiveRestore, CheckCircle2, Handshake, HelpCircle, Mail, MailOpen, Trash2 } from 'lucide-react';
import { AdminHeader } from '@/components/admin/AdminHeader';

interface Enquiry {
  id: string;
  type: 'CONTACT' | 'PARTNER' | 'EXPERT_QUESTION';
  status: 'NEW' | 'READ' | 'REPLIED' | 'ARCHIVED';
  name: string | null;
  email: string | null;
  organisation: string | null;
  subject: string | null;
  message: string;
  locale: string;
  handledBy: string | null;
  createdAt: string;
}

interface ListResponse {
  items: Enquiry[];
  total: number;
  page: number;
  pages: number;
  unread: Partial<Record<Enquiry['type'], number>>;
}

const TYPES = {
  CONTACT: { label: 'Contact', icon: Mail, tone: 'bg-[#EAF2FF] text-[#1D5FE0]' },
  PARTNER: { label: 'Partner with Us', icon: Handshake, tone: 'bg-[#F1EAFB] text-[#6B3FD4]' },
  EXPERT_QUESTION: { label: 'Expert question', icon: HelpCircle, tone: 'bg-[#FFF1E7] text-[#B34F18]' },
} as const;

const STATUSES = {
  NEW: { label: 'New', tone: 'bg-amber-100 text-amber-800' },
  READ: { label: 'Read', tone: 'bg-gray-100 text-gray-700' },
  REPLIED: { label: 'Replied', tone: 'bg-emerald-100 text-emerald-800' },
  ARCHIVED: { label: 'Archived', tone: 'bg-slate-200 text-slate-700' },
} as const;

const TABS: { value: '' | Enquiry['type']; label: string }[] = [
  { value: '', label: 'All' },
  { value: 'CONTACT', label: 'Contact' },
  { value: 'PARTNER', label: 'Partner with Us' },
  { value: 'EXPERT_QUESTION', label: 'Expert questions' },
];

const when = new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Kolkata' });
const actionClass =
  'inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#DDE5F5] bg-white text-xs font-semibold text-[#0B1F6B] hover:bg-[#EAF2FF] transition-colors';

export default function AdminEnquiriesPage() {
  const [type, setType] = useState<'' | Enquiry['type']>('');
  const [status, setStatus] = useState<'' | Enquiry['status']>('');
  const [page, setPage] = useState(1);
  const [data, setData] = useState<ListResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [openId, setOpenId] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const res = await fetch(`/api/admin/enquiries?${new URLSearchParams({ type, status, page: String(page) })}`);
      if (res.status === 401) {
        window.location.assign('/admin/login?redirect=/admin/enquiries');
        return;
      }
      const body = await res.json();
      if (!res.ok) throw new Error(body.error);
      setData(body);
      setError(null);
    } catch (e) {
      setError(e instanceof Error && e.message ? e.message : 'Enquiries could not be loaded.');
    }
  }, [type, status, page]);

  useEffect(() => {
    const run = async () => {
      await load();
    };
    void run();
  }, [load]);

  const change = async (url: string, init: RequestInit) => {
    const res = await fetch(url, init).catch(() => null);
    if (!res?.ok) setError('The change could not be saved. Please try again.');
    await load();
    window.dispatchEvent(new Event('enquiries-changed'));
  };
  const mark = (id: string, next: Enquiry['status']) =>
    change('/api/admin/enquiries', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id, status: next }) });

  const toggle = (item: Enquiry) => {
    setOpenId(openId === item.id ? null : item.id);
    if (openId !== item.id && item.status === 'NEW') void mark(item.id, 'READ');
  };
  const remove = (item: Enquiry) => {
    if (confirm('Delete this message permanently? It cannot be restored.')) void change(`/api/admin/enquiries?id=${encodeURIComponent(item.id)}`, { method: 'DELETE' });
  };

  return (
    <>
      <AdminHeader
        title="Enquiries"
        subtitle="Messages from the Contact, Partner with Us and Ask the Expert forms"
        onRefresh={load}
        showPublish={false}
      />

      <main className="p-6 sm:p-8 space-y-5 max-w-[1200px] w-full mx-auto">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by form">
            {TABS.map((tab) => {
              const unread = tab.value ? (data?.unread[tab.value] ?? 0) : Object.values(data?.unread ?? {}).reduce((a, b) => a + (b ?? 0), 0);
              return (
                <button
                  key={tab.value}
                  type="button"
                  aria-pressed={type === tab.value}
                  onClick={() => {
                    setType(tab.value);
                    setPage(1);
                  }}
                  className={`px-4 py-2 rounded-full text-xs font-semibold border transition-colors ${
                    type === tab.value ? 'bg-[#0B1F6B] text-white border-[#0B1F6B]' : 'bg-white text-[#0B1F6B] border-[#DDE5F5] hover:bg-[#EAF2FF]'
                  }`}
                >
                  {tab.label}
                  {unread > 0 && <span className="ml-2 px-1.5 py-0.5 rounded-full bg-amber-400 text-[#3A2A00] text-[10px] font-bold">{unread} new</span>}
                </button>
              );
            })}
          </div>
          <label className="text-xs font-semibold text-[#0B1F6B] flex items-center gap-2">
            Status
            <select
              value={status}
              onChange={(e) => {
                setStatus(e.target.value as typeof status);
                setPage(1);
              }}
              className="px-3 py-2 rounded-xl border border-[#DDE5F5] bg-white text-xs text-[#1E2A4A]"
            >
              <option value="">All except archived</option>
              {Object.entries(STATUSES).map(([value, s]) => (
                <option key={value} value={value}>
                  {s.label}
                </option>
              ))}
            </select>
          </label>
        </div>

        {error && (
          <p role="alert" className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-sm text-rose-800">
            {error}
          </p>
        )}

        {!data && !error && <p className="p-10 text-center text-sm text-[#5B6785]">Loading enquiries…</p>}
        {data && data.items.length === 0 && (
          <p className="p-10 text-center text-sm text-[#5B6785] bg-white rounded-3xl border border-[#DDE5F5]">No messages here yet.</p>
        )}

        {data && data.items.length > 0 && (
          <ul className="space-y-3">
            {data.items.map((item) => {
              const kind = TYPES[item.type];
              const Icon = kind.icon;
              const open = openId === item.id;
              return (
                <li key={item.id} className="bg-white rounded-2xl border border-[#DDE5F5] shadow-2xs">
                  <button type="button" onClick={() => toggle(item)} aria-expanded={open} className="w-full text-left p-4 sm:p-5 flex items-start gap-4 rounded-2xl hover:bg-[#FAFCFF]">
                    <span className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${kind.tone}`}>
                      <Icon className="w-5 h-5" aria-hidden="true" />
                    </span>
                    <span className="flex-1 min-w-0">
                      <span className="flex flex-wrap items-center gap-2">
                        <span className={`text-sm text-[#0B1F6B] ${item.status === 'NEW' ? 'font-bold' : 'font-semibold'}`}>{item.name ?? 'Anonymous'}</span>
                        {item.organisation && <span className="text-xs text-[#5B6785]">{item.organisation}</span>}
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${kind.tone}`}>{kind.label}</span>
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${STATUSES[item.status].tone}`}>{STATUSES[item.status].label}</span>
                      </span>
                      <span className="block text-sm text-[#1E2A4A] mt-1 truncate">
                        {item.subject && <strong className="font-semibold">{item.subject}: </strong>}
                        {item.message}
                      </span>
                    </span>
                    <span className="text-xs text-[#5B6785] shrink-0 hidden sm:block">{when.format(new Date(item.createdAt))}</span>
                  </button>

                  {open && (
                    <div className="px-5 pb-5 sm:pl-[76px] space-y-4">
                      <dl className="grid sm:grid-cols-2 gap-x-6 gap-y-2 text-sm">
                        {item.email && (
                          <div>
                            <dt className="text-xs text-[#5B6785]">Email</dt>
                            <dd className="break-all">{item.email}</dd>
                          </div>
                        )}
                        {item.organisation && (
                          <div>
                            <dt className="text-xs text-[#5B6785]">Organisation</dt>
                            <dd>{item.organisation}</dd>
                          </div>
                        )}
                        <div>
                          <dt className="text-xs text-[#5B6785]">Received</dt>
                          <dd>{when.format(new Date(item.createdAt))}</dd>
                        </div>
                        <div>
                          <dt className="text-xs text-[#5B6785]">Page language</dt>
                          <dd>{item.locale.toUpperCase()}</dd>
                        </div>
                        {item.handledBy && (
                          <div>
                            <dt className="text-xs text-[#5B6785]">Last handled by</dt>
                            <dd>{item.handledBy}</dd>
                          </div>
                        )}
                      </dl>
                      <p className="whitespace-pre-wrap break-words text-sm leading-relaxed p-4 rounded-2xl bg-[#F8FAFF] border border-[#DDE5F5]">{item.message}</p>
                      <div className="flex flex-wrap gap-2">
                        {item.email && (
                          <a
                            href={`mailto:${encodeURIComponent(item.email)}?subject=${encodeURIComponent(`Re: ${item.subject ?? 'Your message to OneVitiligo'}`)}`}
                            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#1D5FE0] text-white text-xs font-semibold hover:bg-[#0B1F6B] transition-colors"
                          >
                            <Mail className="w-3.5 h-3.5" aria-hidden="true" /> Reply by email
                          </a>
                        )}
                        {item.status !== 'REPLIED' && (
                          <button type="button" className={actionClass} onClick={() => mark(item.id, 'REPLIED')}>
                            <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" /> {item.type === 'EXPERT_QUESTION' ? 'Mark as handled' : 'Mark as replied'}
                          </button>
                        )}
                        {item.status !== 'NEW' && (
                          <button
                            type="button"
                            className={actionClass}
                            onClick={() => {
                              setOpenId(null);
                              void mark(item.id, 'NEW');
                            }}
                          >
                            <MailOpen className="w-3.5 h-3.5" aria-hidden="true" /> Mark as new
                          </button>
                        )}
                        {item.status !== 'ARCHIVED' ? (
                          <button type="button" className={actionClass} onClick={() => mark(item.id, 'ARCHIVED')}>
                            <Archive className="w-3.5 h-3.5" aria-hidden="true" /> Archive
                          </button>
                        ) : (
                          <button type="button" className={actionClass} onClick={() => mark(item.id, 'READ')}>
                            <ArchiveRestore className="w-3.5 h-3.5" aria-hidden="true" /> Restore
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => remove(item)}
                          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-rose-200 bg-white text-xs font-semibold text-rose-700 hover:bg-rose-50 transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" /> Delete
                        </button>
                      </div>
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
              Page {data.page} of {data.pages} ({data.total} messages)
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
