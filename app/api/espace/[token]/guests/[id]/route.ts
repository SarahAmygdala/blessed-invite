import { NextResponse } from 'next/server';
import { store } from '@/lib/store';
import { getClientEvent, getClientGuest } from '@/lib/espace';
import { getPlan } from '@/lib/plans';
import type { Guest } from '@/lib/types';
import { seatsTaken, seatsUsed, tableFullError } from '@/lib/tables';

type Ctx = { params: Promise<{ token: string; id: string }> };

/** Modification d'un invité par le client : nom, nombre de places, table. */
export async function PATCH(req: Request, { params }: Ctx) {
  const { token, id } = await params;
  const event = await getClientEvent(token);
  if (!event) return NextResponse.json({ error: 'Lien invalide.' }, { status: 404 });
  if (event.isDemo) return NextResponse.json({ error: 'Espace de démonstration : essayez librement, mais les invités ne sont pas modifiés.' }, { status: 403 });
  const guest = await getClientGuest(event, id);
  if (!guest) return NextResponse.json({ error: 'Invité introuvable.' }, { status: 404 });

  const body = await req.json().catch(() => ({}));
  const patch: Partial<Guest> = {};
  if (typeof body.name === 'string') {
    if (!body.name.trim()) return NextResponse.json({ error: 'Le nom ne peut pas être vide.' }, { status: 400 });
    patch.name = body.name.trim().slice(0, 100);
  }
  if (body.maxSeats !== undefined) {
    const n = Number(body.maxSeats);
    if (!Number.isInteger(n) || n < 1 || n > 20) return NextResponse.json({ error: 'Entre 1 et 20 places.' }, { status: 400 });
    if (guest.status === 'yes' && n < guest.seatsConfirmed) {
      return NextResponse.json({ error: `Cet invité a déjà confirmé ${guest.seatsConfirmed} place(s).` }, { status: 400 });
    }
    patch.maxSeats = n;
  }
  if (body.table !== undefined) {
    if (!getPlan(event.plan).tables) return NextResponse.json({ error: 'Le plan de table fait partie de l’offre Premium.' }, { status: 400 });
    const name = String(body.table).trim();
    if (name && !(event.tables ?? []).some((t) => t.name === name)) return NextResponse.json({ error: 'Table inconnue.' }, { status: 400 });
    patch.table = name || undefined;
  }

  // Table pleine : on bloque si l'invité change de table ou prend plus de places qu'avant
  const next = { ...guest, ...patch };
  if (next.table && (next.table !== guest.table || seatsTaken(next) > seatsTaken(guest))) {
    const def = (event.tables ?? []).find((t) => t.name === next.table);
    if (def) {
      const free = def.seats - seatsUsed(await store.listGuests(event.id), def.name, guest.id);
      const error = tableFullError(def.name, free, seatsTaken(next));
      if (error) return NextResponse.json({ error }, { status: 400 });
    }
  }

  await store.updateGuest(guest.id, patch);
  return NextResponse.json({ ok: true });
}

export async function DELETE(_req: Request, { params }: Ctx) {
  const { token, id } = await params;
  const event = await getClientEvent(token);
  if (!event) return NextResponse.json({ error: 'Lien invalide.' }, { status: 404 });
  if (event.isDemo) return NextResponse.json({ error: 'Espace de démonstration : essayez librement, mais les invités ne sont pas modifiés.' }, { status: 403 });
  const guest = await getClientGuest(event, id);
  if (!guest) return NextResponse.json({ error: 'Invité introuvable.' }, { status: 404 });
  if (guest.checkedInAt) return NextResponse.json({ error: 'Cet invité est déjà entré.' }, { status: 400 });
  await store.deleteGuest(guest.id);
  return NextResponse.json({ ok: true });
}
