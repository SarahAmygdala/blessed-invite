import { NextResponse } from 'next/server';
import { checkIn } from '@/lib/checkin';

/** Contrôle d'entrée depuis l'admin (tous les événements). */
export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  return NextResponse.json(await checkIn(String(body?.payload ?? ''), body?.eventId ? String(body.eventId) : null, { revealOther: true }));
}
