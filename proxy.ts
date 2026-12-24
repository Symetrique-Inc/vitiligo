import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

const COOKIE_NAME = 'onevitiligo_admin_session';

// Languages with their own URL prefix besides English (keep in sync with URL_LOCALES in lib/i18n.ts;
// the proxy does not import app modules).
const PREFIXED_LOCALES = ['hi'];

function adminGuard(request: NextRequest): NextResponse {
  const { pathname } = request.nextUrl;
  const sessionCookie = request.cookies.get(COOKIE_NAME);
  const authHeader = request.headers.get('authorization');
  const hasToken = Boolean(sessionCookie?.value || (authHeader && authHeader.startsWith('Bearer ')));

  // 1. Protected Admin Pages: /admin/:path* (excluding /admin/login)
  if (pathname.startsWith('/admin') && pathname !== '/admin/login') {
    if (!hasToken) {
      const loginUrl = new URL('/admin/login', request.url);
      loginUrl.searchParams.set('redirect', pathname);
      return NextResponse.redirect(loginUrl);
    }
  }

  // 2. Protected Admin API Routes: /api/admin/:path* (excluding /api/admin/auth/login)
  if (pathname.startsWith('/api/admin') && pathname !== '/api/admin/auth/login') {
    if (!hasToken) {
      return NextResponse.json(
        { error: 'Unauthorized: Admin authentication required' },
        { status: 401 }
      );
    }
  }

  // 3. If already logged in, redirect /admin/login to /admin/translations
  if (pathname === '/admin/login' && hasToken) {
    return NextResponse.redirect(new URL('/admin/translations', request.url));
  }

  return NextResponse.next();
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname.startsWith('/admin') || pathname.startsWith('/api/admin')) {
    return adminGuard(request);
  }
  if (pathname.startsWith('/api/')) return NextResponse.next();

  // AI agents that ask for Markdown (Accept: text/markdown) get a Markdown copy of the page.
  // Browsers never send this, so they always get the normal HTML page.
  if ((request.headers.get('accept') ?? '').includes('text/markdown')) {
    const url = request.nextUrl.clone();
    url.pathname = pathname === '/' ? '/api/markdown' : `/api/markdown${pathname}`;
    url.search = '';
    return NextResponse.rewrite(url);
  }

  const first = pathname.split('/')[1] ?? '';

  // Hindi (and future prefixed languages) are served from app/[lang] as they are.
  if (PREFIXED_LOCALES.includes(first)) return NextResponse.next();

  // English has no prefix: /en/faqs permanently redirects to /faqs, so each page has one English URL.
  if (first === 'en') {
    const url = request.nextUrl.clone();
    url.pathname = pathname.slice(3) || '/';
    return NextResponse.redirect(url, 308);
  }

  // Unprefixed URLs are the English pages, prebuilt under app/[lang] with lang = 'en'.
  const url = request.nextUrl.clone();
  url.pathname = `/en${pathname === '/' ? '' : pathname}`;
  return NextResponse.rewrite(url);
}

export const config = {
  // Everything except Next.js internals and files with an extension (images, sitemap.xml, robots.txt, icons).
  matcher: ['/((?!_next/|.*\\.[^/]+$).*)'],
};
