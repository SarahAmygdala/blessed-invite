import type { Account, EventRecord, Guest, Order } from '@/lib/types';

/** Accès aux données. Deux implémentations : démo (fichier JSON) et Supabase. */
export interface Store {
  listEvents(): Promise<EventRecord[]>;
  getEvent(id: string): Promise<EventRecord | null>;
  getEventBySlug(slug: string): Promise<EventRecord | null>;
  getEventByClientToken(token: string): Promise<EventRecord | null>;
  createEvent(event: EventRecord): Promise<EventRecord>;
  updateEvent(id: string, patch: Partial<EventRecord>): Promise<EventRecord | null>;

  listGuests(eventId: string): Promise<Guest[]>;
  countGuests(eventId: string): Promise<number>;
  getGuest(id: string): Promise<Guest | null>;
  getGuestByToken(token: string): Promise<Guest | null>;
  insertGuests(guests: Guest[]): Promise<Guest[]>;
  updateGuest(id: string, patch: Partial<Guest>): Promise<Guest | null>;
  deleteGuest(id: string): Promise<void>;
  /** Marque l'entrée seulement si l'invité n'est pas déjà entré. Renvoie false sinon (anti double scan). */
  checkInGuest(id: string, at: string): Promise<boolean>;

  listOrders(): Promise<Order[]>;
  getOrder(id: string): Promise<Order | null>;
  getOrderByRef(ref: string): Promise<Order | null>;
  createOrder(order: Order): Promise<Order>;
  updateOrder(id: string, patch: Partial<Order>): Promise<Order | null>;

  /** Comptes clients (e-mail en minuscules) */
  getAccount(id: string): Promise<Account | null>;
  getAccountByEmail(email: string): Promise<Account | null>;
  getAccountByResetToken(tokenHash: string): Promise<Account | null>;
  createAccount(account: Account): Promise<Account>;
  updateAccount(id: string, patch: Partial<Account>): Promise<Account | null>;
  /** Événements dont l'e-mail client est cette adresse (comparaison sans majuscules) */
  listEventsByClientEmail(email: string): Promise<EventRecord[]>;
}
