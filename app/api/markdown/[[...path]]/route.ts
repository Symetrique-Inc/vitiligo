import { readFile } from 'node:fs/promises';
import path from 'node:path';
import type { NextRequest } from 'next/server';
import { SITE_HOSTS, SITE_URL } from '@/lib/site';

/**
 * Markdown copy of a page for AI agents. proxy.ts sends a page request here (/api/markdown/<page path>) when the request
 * asks for `Accept: text/markdown`; browsers never ask for that, so they keep getting HTML.
 *
 * The homepage returns the curated /llms.txt summary. Every other page is fetched as normal
 * HTML from this same site and its <main> content is converted to Markdown, so the copy can
 * never drift from what visitors see.
 */

const NO_STORE = {
  'Content-Type': 'text/markdown; charset=utf-8',
  // Never let a CDN keep this under the page URL, or browsers could be served Markdown.
  'Cache-Control': 'private, no-store',
  Vary: 'Accept',
  'X-Robots-Tag': 'noindex',
};

export async function GET(request: NextRequest, { params }: { params: Promise<{ path?: string[] }> }) {
  const { path: segments = [] } = await params;
  const pagePath = `/${segments.map(encodeURIComponent).join('/')}`;
  const origin = request.nextUrl.origin;
  // Where the server reaches its own pages. The VPS sets INTERNAL_APP_URL (inside the container).
  // On shared hosting it cannot reach itself internally, so it uses the public address instead.
  const host = (request.headers.get('x-forwarded-host') ?? request.headers.get('host') ?? '').replace(/:\d+$/, '').toLowerCase();
  const fetchOrigin = process.env.INTERNAL_APP_URL || (SITE_HOSTS.includes(host) ? SITE_URL : origin);

  // Only same-site page paths: no protocol-relative URLs, no API or admin routes.
  let target: URL;
  try {
    target = new URL(pagePath, origin);
  } catch {
    return new Response('Bad path\n', { status: 400, headers: NO_STORE });
  }
  if (!pagePath.startsWith('/') || pagePath.startsWith('//') || target.origin !== origin || /^\/(api|admin)(\/|$)/.test(target.pathname)) {
    return new Response('Bad path\n', { status: 400, headers: NO_STORE });
  }

  if (target.pathname === '/' || target.pathname === '/en') {
    const llms = await readFile(path.join(process.cwd(), 'public', 'llms.txt'), 'utf-8');
    return new Response(llms, { headers: NO_STORE });
  }

  const canonical = `${SITE_URL}${target.pathname}`;
  let res: Response;
  try {
    res = await fetch(new URL(target.pathname, fetchOrigin), {
      headers: { Accept: 'text/html', 'User-Agent': `Mozilla/5.0 (compatible; OneVitiligo-Markdown/1.0; +${SITE_URL})` },
      cache: 'no-store',
      redirect: 'follow',
      signal: AbortSignal.timeout(15000),
    });
  } catch {
    // Never answer an agent with a bare server error: point it to the normal page instead.
    return new Response(`# OneVitiligo\n\nThe Markdown copy of this page is not available right now. Read it at ${canonical}\n`, {
      status: 503,
      headers: { ...NO_STORE, 'Retry-After': '60' },
    });
  }
  if (!res.ok) {
    return new Response(`# Page not found\n\n${target.href}\n`, { status: res.status === 404 ? 404 : 502, headers: NO_STORE });
  }
  const html = await res.text();
  return new Response(pageToMarkdown(html, canonical), { headers: NO_STORE });
}

function pageToMarkdown(html: string, url: string): string {
  const title = decode(match(html, /<title[^>]*>([\s\S]*?)<\/title>/i));
  const description = decode(match(html, /<meta name="description" content="([^"]*)"/i));
  const main = match(html, /<main[^>]*>([\s\S]*?)<\/main>/i) || match(html, /<body[^>]*>([\s\S]*?)<\/body>/i);

  const header = [`# ${title}`, '', description ? `> ${description}\n` : '', `Source: ${url}`, ''].join('\n');
  return `${header}\n${htmlToMarkdown(main, url)}\n`;
}

function match(text: string, re: RegExp): string {
  return re.exec(text)?.[1] ?? '';
}

/** A small HTML-to-Markdown converter for the site's own, well-formed page markup. */
function htmlToMarkdown(html: string, baseUrl: string): string {
  let s = html
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<(script|style|svg|noscript|template|button|form|nav)\b[\s\S]*?<\/\1>/gi, '')
    .replace(/<(img|input|select|textarea)\b[^>]*>/gi, '');

  s = s.replace(/<h([1-6])\b[^>]*>([\s\S]*?)<\/h\1>/gi, (_, level: string, inner: string) => `\n\n${'#'.repeat(Math.min(Number(level) + 1, 6))} ${inline(inner)}\n\n`);
  s = s.replace(/<table\b[^>]*>([\s\S]*?)<\/table>/gi, (_, table: string) => {
    const rows = [...table.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/gi)]
      .map((r) => [...r[1].matchAll(/<t[hd]\b[^>]*>([\s\S]*?)<\/t[hd]>/gi)].map((c) => inline(c[1]).replace(/\|/g, '\\|')))
      .filter((cells) => cells.length);
    if (!rows.length) return '';
    const lines = rows.map((cells) => `| ${cells.join(' | ')} |`);
    lines.splice(1, 0, `| ${rows[0].map(() => '---').join(' | ')} |`);
    // Placeholder newlines survive the whitespace clean-up below as real line breaks.
    return `\n\n${lines.join('\u0000')}\n\n`;
  });
  s = s.replace(/<li\b[^>]*>([\s\S]*?)<\/li>/gi, (_, inner: string) => `\n- ${inline(inner)}`);
  s = s.replace(/<(p|div|section|article|blockquote|ul|ol|table|thead|tbody|details|summary|dd|dt|figcaption)\b[^>]*>/gi, '\n\n');
  s = s.replace(/<\/(p|div|section|article|blockquote|ul|ol|table|thead|tbody|details|summary|dd|dt|figcaption)>/gi, '\n\n');
  s = inline(s, baseUrl, true);

  return s
    .replace(/\u0000/g, '\n')
    .split('\n')
    .map((line) => line.replace(/[ \t]+/g, ' ').trim())
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

/** Converts inline markup (links, bold, italics, line breaks) and strips any remaining tags. */
function inline(html: string, baseUrl = SITE_URL, keepNewlines = false): string {
  let s = html
    .replace(/<br\s*\/?>/gi, keepNewlines ? '\n' : ' ')
    .replace(/<a\b[^>]*href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/gi, (_, href: string, text: string) => {
      const label = inline(text);
      if (!label) return '';
      if (href.startsWith('#') || href.startsWith('javascript:')) return label;
      let abs = href;
      try {
        abs = new URL(decode(href), baseUrl).href;
      } catch {
        /* keep as is */
      }
      return `[${label}](${abs})`;
    })
    .replace(/<(strong|b)\b[^>]*>([\s\S]*?)<\/\1>/gi, (_, __, t: string) => {
      const v = inline(t);
      return v ? `**${v}**` : '';
    })
    .replace(/<(em|i)\b[^>]*>([\s\S]*?)<\/\1>/gi, (_, __, t: string) => {
      const v = inline(t);
      return v ? `*${v}*` : '';
    })
    .replace(/<[^>]+>/g, keepNewlines ? '' : ' ');
  s = decode(s);
  return keepNewlines ? s : s.replace(/\s+/g, ' ').trim();
}

function decode(text: string): string {
  return text
    .replace(/&nbsp;/g, ' ')
    .replace(/&quot;/g, '"')
    .replace(/&#x27;|&#39;|&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&#x([0-9a-f]+);/gi, (_, h: string) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d: string) => String.fromCodePoint(Number(d)))
    .replace(/&amp;/g, '&');
}
