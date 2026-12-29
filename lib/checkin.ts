import { store } from './store';
import { getPlan } from './plans';
import { readTicketPayload } from './tokens';
import { eventTitle, formatTime } from './format';

export type CheckinResult =
  | { result: 'invalid' }
  | { result: 'ok' | 'already' | 'wrong_event' | 'not_yes'; guest: { name: string; seats: number; table?: string; event: string; at?: string } };

/**
 * Contrôle d'entrée (admin et espace client).
 *  ok → entrée validée · already → déjà scanné · invalid → QR inconnu ou falsifié
 *  wrong_event → billet d'un autre événement · not_yes → présence non confirmée
 * Accepte le contenu du QR ("BI1.<code>.<signature>") ou le code tapé à la main.
 */
export async function checkIn(raw: string, eventId: string | null, opts: { dryRun?: boolean; revealOther?: boolean } = {}): Promise<CheckinResult> {
  const value = raw.trim();
  const token = value.startsWith('BI1.') ? readTicketPayload(value) : value.toUpperCase();
  if (!token) return { result: 'invalid' };

  const guest = await store.getGuestByToken(token);
  if (!guest) return { result: 'invalid' };
  const event = await store.getEvent(guest.eventId);
  if (!event || !getPlan(event.plan).qrTicket) return { result: 'invalid' };

  const info = { name: guest.name, seats: guest.seatsConfirmed, table: guest.table, event: eventTitle(event.content.hosts) };
  // Billet d'un autre événement : le client ne voit ni le nom de l'invité ni l'événement (seul l'admin les voit)
  if (eventId && event.id !== eventId) return { result: 'wrong_event', guest: opts.revealOther ? info : { name: '', seats: 0, event: '' } };
  if (guest.status !== 'yes') return { result: 'not_yes', guest: info };

  // Essai (démo) : rien n'est écrit
  if (opts.dryRun) return guest.checkedInAt ? { result: 'already', guest: { ...info, at: formatTime(guest.checkedInAt) } } : { result: 'ok', guest: info };
  const ok = await store.checkInGuest(guest.id, new Date().toISOString());
  if (!ok) {
    const fresh = await store.getGuest(guest.id);
    return { result: 'already', guest: { ...info, at: fresh?.checkedInAt ? formatTime(fresh.checkedInAt) : '' } };
  }
  return { result: 'ok', guest: info };
}
