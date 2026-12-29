import Link from '@/components/LocaleLink';
import React from 'react';
import { SITE_HOSTS as HOSTS } from '@/lib/site';

/**
 * A small, safe Markdown renderer for assistant answers: paragraphs, headings, bullet and
 * numbered lists, **bold**, *italic* and [links](url). It builds React elements, never raw
 * HTML, so model output cannot inject markup. Links are limited to http(s) and site paths.
 */

const SITE_HOSTS = new Set(HOSTS);

function renderLink(label: string, href: string, key: string) {
  const className = 'font-medium text-[#1D5FE0] underline underline-offset-2 hover:text-[#0B1F6B]';
  if (href.startsWith('/')) {
    return <Link key={key} href={href} className={className}>{label}</Link>;
  }
  let url: URL;
  try {
    url = new URL(href);
  } catch {
    return <span key={key}>{label}</span>;
  }
  if (url.protocol !== 'https:' && url.protocol !== 'http:') return <span key={key}>{label}</span>;
  if (SITE_HOSTS.has(url.hostname)) {
    return <Link key={key} href={`${url.pathname}${url.search}${url.hash}`} className={className}>{label}</Link>;
  }
  return (
    <a key={key} href={url.href} target="_blank" rel="noopener noreferrer nofollow" className={className}>
      {label}
    </a>
  );
}

const INLINE = /(\*\*[^*]+\*\*|\[[^\]]+\]\([^)\s]+\)|\*[^*\s][^*]*\*|https?:\/\/[^\s)]+)/g;

function renderInline(text: string, keyPrefix: string): React.ReactNode[] {
  const out: React.ReactNode[] = [];
  let last = 0;
  let i = 0;
  for (const match of text.matchAll(INLINE)) {
    const token = match[0];
    const start = match.index ?? 0;
    if (start > last) out.push(text.slice(last, start));
    const key = `${keyPrefix}-${i++}`;
    if (token.startsWith('**')) {
      out.push(<strong key={key} className="font-semibold text-[#0B1F6B]">{token.slice(2, -2)}</strong>);
    } else if (token.startsWith('[')) {
      const m = /^\[([^\]]+)\]\(([^)\s]+)\)$/.exec(token);
      out.push(m ? renderLink(m[1], m[2], key) : token);
    } else if (token.startsWith('*')) {
      out.push(<em key={key}>{token.slice(1, -1)}</em>);
    } else {
      out.push(renderLink(token.replace(/[.,;:]+$/, ''), token.replace(/[.,;:]+$/, ''), key));
    }
    last = start + token.length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

export function AssistantMarkdown({ text }: { text: string }) {
  const blocks: React.ReactNode[] = [];
  const lines = text.replace(/\r\n/g, '\n').split('\n');
  let list: { ordered: boolean; items: string[] } | null = null;
  let paragraph: string[] = [];

  const flushParagraph = () => {
    if (paragraph.length) {
      const k = `p${blocks.length}`;
      blocks.push(<p key={k}>{renderInline(paragraph.join(' '), k)}</p>);
      paragraph = [];
    }
  };
  const flushList = () => {
    if (list) {
      const k = `l${blocks.length}`;
      const items = list.items.map((item, idx) => <li key={`${k}-${idx}`}>{renderInline(item, `${k}-${idx}`)}</li>);
      blocks.push(
        list.ordered
          ? <ol key={k} className="list-decimal pl-5 space-y-1">{items}</ol>
          : <ul key={k} className="list-disc pl-5 space-y-1 marker:text-[#1D5FE0]">{items}</ul>,
      );
      list = null;
    }
  };

  for (const raw of lines) {
    const line = raw.trim();
    const bullet = /^[-*•]\s+(.*)$/.exec(line);
    const numbered = /^\d+[.)]\s+(.*)$/.exec(line);
    const heading = /^#{1,6}\s+(.*)$/.exec(line);

    if (!line) {
      flushParagraph();
      flushList();
    } else if (heading) {
      flushParagraph();
      flushList();
      const k = `h${blocks.length}`;
      blocks.push(<p key={k} className="font-semibold text-[#0B1F6B]">{renderInline(heading[1], k)}</p>);
    } else if (bullet || numbered) {
      flushParagraph();
      const ordered = Boolean(numbered);
      if (list && list.ordered !== ordered) flushList();
      if (!list) list = { ordered, items: [] };
      list.items.push((bullet ?? numbered)![1]);
    } else {
      flushList();
      paragraph.push(line);
    }
  }
  flushParagraph();
  flushList();

  return <div className="space-y-3 leading-relaxed">{blocks}</div>;
}
