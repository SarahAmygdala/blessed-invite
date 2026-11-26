import { store } from '@/lib/store';
import { getPlan, guestLimit } from '@/lib/plans';
import { newId, newToken } from '@/lib/tokens';
import type { EventRecord, Guest } from '@/lib/types';
import { seatsUsed, tableFullError } from '@/lib/tables';

/**
 * Lit une liste collée par l'admin, une invitation par ligne :
 *   Famille Rakoto ; 4 ; Table 1
 *   Andry & Fara ; 2
 *   Hery
 * (nom ; nombre de places ; table — places et table optionnels)
 */
export function parseGuestLines(text: string) {
  return text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean)
    .map((line) => {
      const [name, seats, table] = line.split(/[;\t]/).map((s) => s?.trim());
      const maxSeats = Math.min(Math.max(parseInt(seats || '1', 10) || 1, 1), 20);
      return { name, maxSeats, table: table || undefined };
    })
    .filter((g) => g.name);
}

export async function addGuests(event: EventRecord, text: string): Promise<{ added: Guest[]; error?: string }> {
  const plan = getPlan(event.plan);
  if (!plan.perGuestLinks) {
    return { added: [], error: `L’offre ${plan.name} n’a pas de liste d’invités (un seul lien partagé).` };
  }
  const rows = parseGuestLines(text);
  if (rows.length === 0) return { added: [], error: 'Aucun invité trouvé dans le texte.' };

  const limit = guestLimit(event);
  const current = await store.countGuests(event.id);
  if (current + rows.length > limit) {
    return {
      added: [],
      error: `Limite atteinte : ${current} + ${rows.length} > ${limit} invitations. Ajoutez un pack (+100 ou +200) à la commande.`,
    };
  }

  // Tables pleines : on refuse toute la liste plutôt que de surcharger une table
  if (plan.tables) {
    const existing = await store.listGuests(event.id);
    const need = new Map<string, number>();
    for (const r of rows) if (r.table) need.set(r.table, (need.get(r.table) ?? 0) + r.maxSeats);
    for (const [name, n] of need) {
      const def = (event.tables ?? []).find((t) => t.name === name);
      // Une table inconnue sera créée avec 10 places
      const free = (def?.seats ?? 10) - (def ? seatsUsed(existing, name) : 0);
      const error = tableFullError(name, free, n);
      if (error) return { added: [], error };
    }
  }

  const now = new Date().toISOString();
  const guests: Guest[] = rows.map((r) => ({
    id: newId(),
    eventId: event.id,
    token: newToken(),
    name: r.name,
    maxSeats: r.maxSeats,
    table: plan.tables ? r.table : undefined,
    status: 'pending',
    seatsConfirmed: 0,
    createdAt: now,
  }));
  const added = await store.insertGuests(guests);
  await ensureTables(event, guests.map((g) => g.table));
  return { added };
}

/** Les tables citées qui n'existent pas encore dans le plan sont créées (10 places par défaut). */
export async function ensureTables(event: EventRecord, names: (string | undefined)[]) {
  if (!getPlan(event.plan).tables) return;
  const tables = [...(event.tables ?? [])];
  let changed = false;
  for (const n of names) {
    const name = n?.trim();
    if (name && !tables.some((t) => t.name === name)) {
      tables.push({ name, seats: 10 });
      changed = true;
    }
  }
  if (changed) {
    await store.updateEvent(event.id, { tables });
    event.tables = tables;
  }
}

export function guestStats(guests: Guest[]) {
  const s = { invitations: guests.length, opened: 0, yes: 0, no: 0, pending: 0, seatsYes: 0, seatsInvited: 0, checkedIn: 0 };
  for (const g of guests) {
    s.seatsInvited += g.maxSeats;
    if (g.openedAt) s.opened++;
    if (g.status === 'yes') {
      s.yes++;
      s.seatsYes += g.seatsConfirmed;
    } else if (g.status === 'no') s.no++;
    else s.pending++;
    if (g.checkedInAt) s.checkedIn++;
  }
  return s;
}
