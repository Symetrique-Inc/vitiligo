import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { ensureEnquiryTable, parseEnquiry } from '@/lib/enquiries';
import { checkRateLimit, getClientIp } from '@/lib/rateLimit';

const NO_STORE = { 'Cache-Control': 'no-store' };
const MAX_BODY = 20_000;

/** Saves one message from a public form. Read them in the admin area under Enquiries. */
export async function POST(request: NextRequest) {
  // JSON only: other websites cannot post this type to us through a visitor's browser.
  if (!request.headers.get('content-type')?.toLowerCase().startsWith('application/json')) {
    return NextResponse.json({ error: 'invalid' }, { status: 415, headers: NO_STORE });
  }
  // The address is only used for this in-memory limit; it is never stored.
  if (!checkRateLimit(`enquiry_${getClientIp(request)}`, 5, 10 * 60 * 1000).allowed) {
    return NextResponse.json({ error: 'rate_limited' }, { status: 429, headers: NO_STORE });
  }

  let body: Record<string, unknown>;
  try {
    const raw = await request.text();
    if (raw.length > MAX_BODY) throw new Error('too large');
    body = JSON.parse(raw);
  } catch {
    return NextResponse.json({ error: 'invalid' }, { status: 400, headers: NO_STORE });
  }

  // Hidden tick box that people never see. Refuse openly: never report success for a message that was not saved.
  if (body?.trapped === true) return NextResponse.json({ error: 'invalid' }, { status: 400, headers: NO_STORE });

  const enquiry = parseEnquiry(body);
  if (!enquiry) return NextResponse.json({ error: 'invalid' }, { status: 400, headers: NO_STORE });

  try {
    await ensureEnquiryTable();
    await prisma.enquiry.create({ data: enquiry });
    return NextResponse.json({ ok: true }, { status: 201, headers: NO_STORE });
  } catch (error) {
    // Never log the message itself: it can hold personal or health details.
    console.error('Enquiry could not be saved:', error instanceof Error ? error.name : 'unknown error');
    return NextResponse.json({ error: 'unavailable' }, { status: 503, headers: NO_STORE });
  }
}
