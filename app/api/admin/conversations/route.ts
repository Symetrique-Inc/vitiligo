import { NextRequest, NextResponse } from 'next/server';
import { isChatRange, listChats, readChat } from '@/lib/assistantAdmin';
import { deleteChats, isChatId } from '@/lib/assistantChats';
import { requireSuperAdmin } from '@/lib/enquiries';

const NO_STORE = { 'Cache-Control': 'private, no-store' };
const denied = () => NextResponse.json({ error: 'Super admin sign-in required' }, { status: 401, headers: NO_STORE });
const failed = (error: unknown) => {
  console.error('Conversations admin error:', error instanceof Error ? error.name : 'unknown error');
  return NextResponse.json({ error: 'The database is not available right now.' }, { status: 503, headers: NO_STORE });
};

/** One conversation (?id), or a list (?range=24h|7d|30d|90d|all, ?visitor, ?page). */
export async function GET(request: NextRequest) {
  try {
    if (!(await requireSuperAdmin(request))) return denied();
    const params = request.nextUrl.searchParams;
    const id = params.get('id');
    if (id) {
      const chat = isChatId(id) ? await readChat(id) : null;
      return NextResponse.json(chat ?? { error: 'Not found' }, { status: chat ? 200 : 404, headers: NO_STORE });
    }
    const range = params.get('range');
    const visitor = params.get('visitor');
    const page = Math.max(1, Math.floor(Number(params.get('page'))) || 1);
    const filter = { range: isChatRange(range) ? range : 'all', ...(isChatId(visitor) && { visitor }) } as const;
    return NextResponse.json(await listChats(filter, page), { headers: NO_STORE });
  } catch (error) {
    return failed(error);
  }
}

/** Permanently delete one conversation. */
export async function DELETE(request: NextRequest) {
  try {
    if (!(await requireSuperAdmin(request))) return denied();
    const id = request.nextUrl.searchParams.get('id');
    if (!isChatId(id)) return NextResponse.json({ error: 'id is required' }, { status: 400, headers: NO_STORE });
    await deleteChats([id]);
    return NextResponse.json({ ok: true }, { headers: NO_STORE });
  } catch (error) {
    return failed(error);
  }
}
