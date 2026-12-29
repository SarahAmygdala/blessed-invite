import { store } from './store';
import { getPlan } from './plans';
import { formatDateTime } from './format';
import type { EventRecord } from './types';

const STATUS = { yes: 'Présent', no: 'Absent', pending: 'En attente' } as const;

/**
 * Une cellule du CSV. Un texte qui commence par = + - @ (ou tabulation / retour) serait exécuté comme une formule
 * par Excel : un invité malveillant pourrait glisser =HYPERLINK(...) dans son message. On le neutralise avec une apostrophe.
 */
function cell(v: string | number | undefined): string {
  let s = String(v ?? '');
  if (typeof v === 'string' && /^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return /[";\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

/** Export CSV (séparateur ;) des invités, qui s'ouvre directement dans Excel en français. */
export async function guestsCsvResponse(event: EventRecord, origin: string): Promise<Response> {
  const plan = getPlan(event.plan);
  const guests = await store.listGuests(event.id);

  const header = ['Nom', 'Places invitées', 'Réponse', 'Places confirmées', ...(plan.tables ? ['Table'] : []), 'Message', 'Ouvert le', 'Répondu le', ...(plan.qrTicket ? ['Entré le'] : []), 'Lien'];
  const rows = guests.map((g) => [
    g.name,
    g.maxSeats,
    STATUS[g.status],
    g.seatsConfirmed,
    ...(plan.tables ? [g.table] : []),
    g.message,
    formatDateTime(g.openedAt),
    formatDateTime(g.respondedAt),
    ...(plan.qrTicket ? [formatDateTime(g.checkedInAt)] : []),
    `${origin}/e/${event.slug}?g=${g.token}`,
  ]);

  const csv = '﻿' + [header, ...rows].map((r) => r.map(cell).join(';')).join('\r\n');
  return new Response(csv, {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="invites-${event.slug}.csv"`,
    },
  });
}
