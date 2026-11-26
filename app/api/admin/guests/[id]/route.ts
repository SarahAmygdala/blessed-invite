import { NextResponse } from 'next/server';
import { store } from '@/lib/store';
import { ensureTables } from '@/lib/guests';
import type { Guest } from '@/lib/types';

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await req.json().catch(() => ({}));

  // Seuls ces champs sont modifiables par l'admin
  const patch: Partial<Guest> = {};
  if (typeof body.name === 'string' && body.name.trim()) patch.name = body.name.trim();
  if (typeof body.table === 'string') patch.table = body.table.trim() || undefined;
  if (Number.isInteger(body.maxSeats) && body.maxSeats >= 1) patch.maxSeats = body.maxSeats;

  const guest = await store.updateGuest(id, patch);
  if (!guest) return NextResponse.json({ error: 'Invité introuvable' }, { status: 404 });
  // Une table saisie dans l'admin apparaît aussi dans le plan de table du client
  if (patch.table) {
    const event = await store.getEvent(guest.eventId);
    if (event) await ensureTables(event, [patch.table]);
  }
  return NextResponse.json({ ok: true });
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await store.deleteGuest(id);
  return NextResponse.json({ ok: true });
}
