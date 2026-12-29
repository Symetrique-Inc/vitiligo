'use client';

import { useCallback, useMemo, useSyncExternalStore } from 'react';

/**
 * Conversation history, stored in this browser (localStorage). Each question sends just the last few
 * messages to /api/assistant, which keeps a copy without the visitor's name. Deleting a conversation
 * here deletes that copy too.
 */

export type ChatRole = 'user' | 'assistant';

export interface ChatMessage {
  id: string;
  role: ChatRole;
  content: string;
  /** Set on an assistant reply that failed or was stopped; it is not sent back as history. */
  error?: boolean;
  /** Trying again makes sense only hours later, so no "try again" button is shown. */
  later?: boolean;
  /** The server keeps a copy of this answer, so it can be rated. */
  saved?: boolean;
  rating?: 'UP' | 'DOWN' | null;
}

export interface Conversation {
  id: string;
  title: string;
  messages: ChatMessage[];
  updatedAt: number;
}

const STORAGE_KEY = 'onevitiligo_ask_conversations';
const CHANGE_EVENT = 'onevitiligo-ask-conversations';
const MAX_CONVERSATIONS = 20;

function read(): string {
  try {
    return localStorage.getItem(STORAGE_KEY) ?? '[]';
  } catch {
    return '[]';
  }
}

function write(conversations: Conversation[]) {
  try {
    const trimmed = [...conversations].sort((a, b) => b.updatedAt - a.updatedAt).slice(0, MAX_CONVERSATIONS);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(trimmed));
  } catch {
    // Storage full or blocked (private mode): history just isn't saved.
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

function subscribe(onChange: () => void) {
  window.addEventListener(CHANGE_EVENT, onChange);
  window.addEventListener('storage', onChange); // other tabs
  return () => {
    window.removeEventListener(CHANGE_EVENT, onChange);
    window.removeEventListener('storage', onChange);
  };
}

function parse(raw: string): Conversation[] {
  try {
    const data = JSON.parse(raw);
    return Array.isArray(data) ? (data as Conversation[]) : [];
  } catch {
    return [];
  }
}

/** Deletes the server's copies. False if that failed, so the visitor can try again. */
export async function deleteSavedCopies(conversations: Conversation[]): Promise<boolean> {
  const ids = conversations.filter((c) => c.messages.some((m) => m.saved)).map((c) => c.id);
  if (!ids.length) return true;
  try {
    const res = await fetch('/api/assistant/conversations', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ids }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export function newId(): string {
  return typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export function useConversations() {
  const raw = useSyncExternalStore(subscribe, read, () => '[]');
  const conversations = useMemo(
    () => parse(raw).sort((a, b) => b.updatedAt - a.updatedAt),
    [raw],
  );

  const save = useCallback((conversation: Conversation) => {
    const others = parse(read()).filter((c) => c.id !== conversation.id);
    write([conversation, ...others]);
  }, []);

  const remove = useCallback((id: string) => {
    write(parse(read()).filter((c) => c.id !== id));
  }, []);

  const clearAll = useCallback(() => write([]), []);

  return { conversations, save, remove, clearAll };
}
