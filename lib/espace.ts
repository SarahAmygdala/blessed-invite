import { store } from './store';
import { newToken } from './tokens';
import { accessFor } from './accounts';
import type { EventRecord, Guest } from './types';

/**
 * Espace client : un lien par événement (/espace/<code>), protégé par le compte du client.
 * Renvoie l'événement seulement si l'accès est autorisé (propriétaire connecté, admin, ou démo) :
 * toutes les pages et API de l'espace passent par ici.
 */
export async function getClientEvent(token: string): Promise<EventRecord | null> {
  const event = await findClientEvent(token);
  if (!event) return null;
  return (await accessFor(event)).state === 'ok' ? event : null;
}

/** L'événement d'un lien, sans vérifier l'accès (écran de connexion / création du mot de passe). */
export async function findClientEvent(token: string): Promise<EventRecord | null> {
  if (!/^[A-Z0-9]{8,40}$/.test(token)) return null;
  return store.getEventByClientToken(token);
}

/** Crée le code d'accès s'il n'existe pas encore (événements créés avant l'espace client). */
export async function ensureClientToken(event: EventRecord): Promise<string> {
  if (event.clientToken) return event.clientToken;
  const token = newToken(20);
  await store.updateEvent(event.id, { clientToken: token });
  return token;
}

/** Vérifie qu'un invité appartient bien à l'événement du client. */
export async function getClientGuest(event: EventRecord, guestId: string): Promise<Guest | null> {
  const g = await store.getGuest(guestId);
  return g && g.eventId === event.id ? g : null;
}

/** Places occupées par un invité dans le plan de table (les absents ne comptent pas). */
export function seatsTaken(g: Guest): number {
  if (g.status === 'no') return 0;
  return g.status === 'yes' ? g.seatsConfirmed : g.maxSeats;
}
