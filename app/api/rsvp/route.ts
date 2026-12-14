import { NextResponse, after } from 'next/server';
import { siteOrigin } from '@/lib/site';
import { notifyRsvpChange } from '@/lib/notify';
import { store } from '@/lib/store';
import { getPlan } from '@/lib/plans';
import { accessFor } from '@/lib/accounts';
import { seatsTaken, seatsUsed } from '@/lib/tables';
import type { Guest, RsvpChange } from '@/lib/types';

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const token = typeof body?.token === 'string' ? body.token.toUpperCase() : '';
  const attending = body?.attending;
  if (!token || typeof attending !== 'boolean') {
    return NextResponse.json({ error: 'Réponse incomplète.' }, { status: 400 });
  }

  const guest = await store.getGuestByToken(token);
  if (!guest) return NextResponse.json({ error: 'Invitation introuvable.' }, { status: 404 });

  const event = await store.getEvent(guest.eventId);
  if (!event) return NextResponse.json({ error: 'Événement introuvable.' }, { status: 404 });
  if (!getPlan(event.plan).rsvp) {
    return NextResponse.json({ error: 'Cette invitation ne propose pas de confirmation en ligne.' }, { status: 400 });
  }
  if (event.content.rsvpDeadline && new Date(event.content.rsvpDeadline).getTime() < Date.now()) {
    return NextResponse.json({ error: 'La date limite de réponse est passée.' }, { status: 400 });
  }
  if (guest.checkedInAt) {
    return NextResponse.json({ error: 'Vous êtes déjà enregistré(e) à l’entrée.' }, { status: 400 });
  }

  const seats = attending ? Math.min(Math.max(Number(body.seats) || 1, 1), guest.maxSeats) : 0;
  const message = typeof body.message === 'string' ? body.message.slice(0, 500).trim() : '';

  // Invitation de démonstration du catalogue : on simule la réponse sans l'enregistrer.
  if (event.isDemo) return NextResponse.json({ status: attending ? 'yes' : 'no', seats, demo: true });

  // Pas encore publiée : aucune réponse enregistrée. Le client (ou l'admin) qui teste son aperçu voit le rendu simulé.
  if (event.status === 'draft') {
    if ((await accessFor(event)).state === 'ok') return NextResponse.json({ status: attending ? 'yes' : 'no', seats, demo: true });
    return NextResponse.json({ error: 'Cette invitation n’est pas encore ouverte aux réponses.' }, { status: 403 });
  }

  const now = new Date().toISOString();
  const status = attending ? 'yes' : 'no';
  const patch: Partial<Guest> = { status, seatsConfirmed: seats, message: message || undefined, respondedAt: now };

  // L'invité avait déjà répondu et change d'avis (ou de nombre de places) : on le note pour prévenir le client
  // (et aussi un invité déjà placé à table qui répond Non pour la première fois : sa place se libère)
  const changed = (guest.status !== 'pending' && (guest.status !== status || guest.seatsConfirmed !== seats)) || (status === 'no' && !!guest.table);
  if (changed) {
    const change: RsvpChange = { at: now, from: guest.status, to: status, seatsFrom: seatsTaken(guest), seatsTo: seats };
    const def = guest.table ? event.tables?.find((t) => t.name === guest.table) : undefined;
    if (guest.table && status === 'no') {
      // Ne vient plus : sa place à table est libérée tout de suite
      patch.table = undefined;
      change.freedTable = guest.table;
      change.reason = 'absent';
    } else if (def && status === 'yes' && seats > seatsTaken(guest)) {
      // Vient avec plus de monde : on garde sa table si elle a la place, sinon il est à replacer
      const free = def.seats - seatsUsed(await store.listGuests(event.id), def.name, guest.id);
      if (seats > free) {
        patch.table = undefined;
        change.freedTable = def.name;
        change.reason = 'full';
      }
    }
    patch.changes = [...(guest.changes ?? []), change].slice(-10);
    patch.changeSeen = false;
  }

  const updated = await store.updateGuest(guest.id, patch);

  // E-mail au client, envoyé après la réponse pour ne pas faire attendre l'invité
  if (changed && updated && patch.changes) {
    const change = patch.changes[patch.changes.length - 1];
    const origin = siteOrigin(req);
    after(() => notifyRsvpChange(event, updated, change, origin).catch((e) => console.error('[alerte e-mail]', e)));
  }
  return NextResponse.json({ status: updated?.status, seats });
}
