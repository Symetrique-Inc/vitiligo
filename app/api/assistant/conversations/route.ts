import { NextRequest, NextResponse } from 'next/server';
import { deleteChats, isChatId } from '@/lib/assistantChats';
import { checkRateLimit, getClientIp } from '@/lib/rateLimit';

/**
 * Deletes the saved copy when a visitor deletes a conversation in their browser. It also works after
 * their session ended: only that browser knows the random conversation ids.
 */
export async function DELETE(request: NextRequest) {
  if (!checkRateLimit(`ask-delete:${getClientIp(request)}`, 60, 10 * 60 * 1000).allowed) {
    return NextResponse.json({ error: 'rate_limited' }, { status: 429 });
  }
  const body = (await request.json().catch(() => null)) as { ids?: unknown } | null;
  const ids = Array.isArray(body?.ids) ? body.ids : [];
  if (!ids.length || ids.length > 50 || !ids.every(isChatId)) {
    return NextResponse.json({ error: 'invalid' }, { status: 400 });
  }
  try {
    await deleteChats(ids);
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error('Chats could not be deleted:', error instanceof Error ? error.name : 'unknown error');
    return NextResponse.json({ error: 'unavailable' }, { status: 503 });
  }
}
