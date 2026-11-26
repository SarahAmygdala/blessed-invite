import { NextResponse } from 'next/server';
import { store } from '@/lib/store';
import { addGuests } from '@/lib/guests';

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const event = await store.getEvent(id);
  if (!event) return NextResponse.json({ error: 'Événement introuvable' }, { status: 404 });

  const body = await req.json().catch(() => null);
  const { added, error } = await addGuests(event, String(body?.text ?? ''));
  if (error) return NextResponse.json({ error }, { status: 400 });
  return NextResponse.json({ added: added.length });
}
