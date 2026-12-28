import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { ENQUIRY_STATUSES, ENQUIRY_TYPES, ensureEnquiryTable, requireSuperAdmin } from '@/lib/enquiries';

const NO_STORE = { 'Cache-Control': 'private, no-store' };
const PAGE_SIZE = 25;
const denied = () => NextResponse.json({ error: 'Super admin sign-in required' }, { status: 401, headers: NO_STORE });
const failed = (error: unknown) => {
  console.error('Enquiries admin error:', error instanceof Error ? error.name : 'unknown error');
  return NextResponse.json({ error: 'The database is not available right now.' }, { status: 503, headers: NO_STORE });
};

/** List enquiries (?type, ?status, ?page), or only the unread count (?summary=1). */
export async function GET(request: NextRequest) {
  try {
    if (!(await requireSuperAdmin(request))) return denied();
    await ensureEnquiryTable();
    const params = request.nextUrl.searchParams;
    if (params.get('summary')) {
      return NextResponse.json({ newCount: await prisma.enquiry.count({ where: { status: 'NEW' } }) }, { headers: NO_STORE });
    }
    const type = ENQUIRY_TYPES.find((t) => t === params.get('type'));
    const status = ENQUIRY_STATUSES.find((s) => s === params.get('status'));
    const page = Math.max(1, Math.floor(Number(params.get('page'))) || 1);
    // Archived messages stay out of the list unless asked for.
    const where = { ...(type ? { type } : {}), status: status ?? { not: 'ARCHIVED' } };
    const [items, total, unread] = await Promise.all([
      prisma.enquiry.findMany({ where, orderBy: { createdAt: 'desc' }, skip: (page - 1) * PAGE_SIZE, take: PAGE_SIZE }),
      prisma.enquiry.count({ where }),
      prisma.enquiry.groupBy({ by: ['type'], where: { status: 'NEW' }, _count: { id: true } }),
    ]);
    return NextResponse.json(
      { items, total, page, pages: Math.max(1, Math.ceil(total / PAGE_SIZE)), unread: Object.fromEntries(unread.map((u) => [u.type, u._count.id])) },
      { headers: NO_STORE },
    );
  } catch (error) {
    return failed(error);
  }
}

/** Change one enquiry's status. */
export async function PATCH(request: NextRequest) {
  try {
    const user = await requireSuperAdmin(request);
    if (!user) return denied();
    const { id, status } = await request.json().catch(() => ({}));
    if (typeof id !== 'string' || !ENQUIRY_STATUSES.includes(status)) {
      return NextResponse.json({ error: 'id and a valid status are required' }, { status: 400, headers: NO_STORE });
    }
    const { count } = await prisma.enquiry.updateMany({ where: { id }, data: { status, handledBy: user.name } });
    return NextResponse.json(count ? { ok: true } : { error: 'Not found' }, { status: count ? 200 : 404, headers: NO_STORE });
  } catch (error) {
    return failed(error);
  }
}

/** Permanently delete one enquiry, e.g. when someone asks for their data to be removed. */
export async function DELETE(request: NextRequest) {
  try {
    if (!(await requireSuperAdmin(request))) return denied();
    const id = request.nextUrl.searchParams.get('id');
    if (!id) return NextResponse.json({ error: 'id is required' }, { status: 400, headers: NO_STORE });
    const { count } = await prisma.enquiry.deleteMany({ where: { id } });
    return NextResponse.json(count ? { ok: true } : { error: 'Not found' }, { status: count ? 200 : 404, headers: NO_STORE });
  } catch (error) {
    return failed(error);
  }
}
