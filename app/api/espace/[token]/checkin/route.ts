import { NextResponse } from 'next/server';
import { getClientEvent } from '@/lib/espace';
import { checkIn } from '@/lib/checkin';
import { getPlan } from '@/lib/plans';

/** Scanner du jour J dans l'espace client : seuls les billets de cet événement sont acceptés. */
export async function POST(req: Request, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const event = await getClientEvent(token);
  if (!event || !getPlan(event.plan).qrTicket) return NextResponse.json({ error: 'Lien invalide.' }, { status: 404 });
  const body = await req.json().catch(() => null);
  return NextResponse.json(await checkIn(String(body?.payload ?? ''), event.id));
}
