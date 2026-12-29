import { NextRequest, NextResponse } from 'next/server';
import { exportChats, isChatRange } from '@/lib/assistantAdmin';
import { ensureChatTables, isChatId } from '@/lib/assistantChats';
import { requireSuperAdmin } from '@/lib/enquiries';

const NO_STORE = { 'Cache-Control': 'private, no-store' };

/** CSV download: one conversation (?id), or all chats in a filter (?range, ?visitor). */
export async function GET(request: NextRequest) {
  try {
    if (!(await requireSuperAdmin(request))) {
      return NextResponse.json({ error: 'Super admin sign-in required' }, { status: 401, headers: NO_STORE });
    }
    await ensureChatTables();
    const params = request.nextUrl.searchParams;
    const id = params.get('id');
    const range = params.get('range');
    const visitor = params.get('visitor');
    if ((id !== null && !isChatId(id)) || (id === null && !isChatRange(range)) || (visitor !== null && !isChatId(visitor))) {
      return NextResponse.json({ error: 'A valid id or range is required' }, { status: 400, headers: NO_STORE });
    }
    const today = new Intl.DateTimeFormat('en-CA', { dateStyle: 'short', timeZone: 'Asia/Kolkata' }).format(new Date());
    const name = id ? `conversation-${id.slice(0, 8)}` : `conversations-${range}${visitor ? `-visitor-${visitor.slice(0, 6)}` : ''}`;
    const target = id ? { id } : { range: isChatRange(range) ? range : ('all' as const), ...(visitor && { visitor }) };
    return new Response(exportChats(target), {
      headers: {
        ...NO_STORE,
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="onevitiligo-${name}-${today}.csv"`,
      },
    });
  } catch (error) {
    console.error('Conversations export error:', error instanceof Error ? error.name : 'unknown error');
    return NextResponse.json({ error: 'The database is not available right now.' }, { status: 503, headers: NO_STORE });
  }
}
