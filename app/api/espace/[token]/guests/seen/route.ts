import { NextResponse } from 'next/server';
import { store } from '@/lib/store';
import { getClientEvent } from '@/lib/espace';

/** Le client a pris connaissance des réponses modifiées : { ids?: string[] } (tous si absent). */
export async function POST(req: Request, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const event = await getClientEvent(token);
  if (!event) return NextResponse.json({ error: 'Lien invalide.' }, { status: 404 });
  if (event.isDemo) return NextResponse.json({ ok: true, demo: true });

  const body = await req.json().catch(() => ({}));
  const ids: string[] | null = Array.isArray(body?.ids) ? body.ids.map(String) : null;
  const guests = await store.listGuests(event.id);
  const toMark = guests.filter((g) => g.changeSeen === false && (!ids || ids.includes(g.id)));
  for (const g of toMark) await store.updateGuest(g.id, { changeSeen: true });
  return NextResponse.json({ ok: true, count: toMark.length });
}
