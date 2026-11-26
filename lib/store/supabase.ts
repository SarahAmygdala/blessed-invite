import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { Account, EventRecord, Guest, Order } from '@/lib/types';
import type { Store } from './types';

/**
 * Stockage Supabase (production). Tables : voir supabase/schema.sql.
 * Utilise la clé "service role" : ce fichier ne doit être importé que côté serveur.
 */

type Row = Record<string, unknown>;

const toEvent = (r: Row): EventRecord => ({
  id: r.id as string,
  slug: r.slug as string,
  type: r.type as EventRecord['type'],
  template: r.template as string,
  plan: r.plan as EventRecord['plan'],
  extraGuests: (r.extra_guests as number) ?? 0,
  status: r.status as EventRecord['status'],
  clientName: r.client_name as string,
  clientPhone: (r.client_phone as string) ?? undefined,
  clientEmail: (r.client_email as string) ?? undefined,
  emailAlerts: (r.email_alerts as boolean) ?? undefined,
  content: r.content as EventRecord['content'],
  createdAt: r.created_at as string,
  isDemo: Boolean(r.is_demo),
  orderId: (r.order_id as string) ?? undefined,
  clientToken: (r.client_token as string) ?? undefined,
  tables: (r.tables as EventRecord['tables']) ?? undefined,
});

const EVENT_COLUMNS: Record<keyof EventRecord, string> = {
  id: 'id',
  slug: 'slug',
  type: 'type',
  template: 'template',
  plan: 'plan',
  extraGuests: 'extra_guests',
  status: 'status',
  clientName: 'client_name',
  clientPhone: 'client_phone',
  clientEmail: 'client_email',
  emailAlerts: 'email_alerts',
  content: 'content',
  createdAt: 'created_at',
  isDemo: 'is_demo',
  orderId: 'order_id',
  clientToken: 'client_token',
  tables: 'tables',
};

function fromEvent(patch: Partial<EventRecord>): Row {
  const row: Row = {};
  for (const [k, v] of Object.entries(patch)) {
    const col = EVENT_COLUMNS[k as keyof EventRecord];
    if (col) row[col] = v === undefined ? null : v;
  }
  return row;
}

// Commandes : les colonnes sont les champs en snake_case (clientName -> client_name).
const snake = (k: string) => k.replace(/[A-Z]/g, (m) => '_' + m.toLowerCase());
const camel = (k: string) => k.replace(/_([a-z])/g, (_, c) => c.toUpperCase());

function toOrder(r: Row): Order {
  const o: Row = {};
  for (const [k, v] of Object.entries(r)) if (v !== null) o[camel(k)] = v;
  return o as unknown as Order;
}

function fromOrder(patch: Partial<Order>): Row {
  const row: Row = {};
  for (const [k, v] of Object.entries(patch)) row[snake(k)] = v === undefined ? null : v;
  return row;
}

const toGuest = (r: Row): Guest => ({
  id: r.id as string,
  eventId: r.event_id as string,
  token: r.token as string,
  name: r.name as string,
  maxSeats: r.max_seats as number,
  status: r.status as Guest['status'],
  seatsConfirmed: (r.seats_confirmed as number) ?? 0,
  message: (r.message as string) ?? undefined,
  table: (r.table_name as string) ?? undefined,
  openedAt: (r.opened_at as string) ?? undefined,
  respondedAt: (r.responded_at as string) ?? undefined,
  checkedInAt: (r.checked_in_at as string) ?? undefined,
  createdAt: r.created_at as string,
  changes: (r.rsvp_changes as Guest['changes']) ?? undefined,
  changeSeen: (r.change_seen as boolean) ?? undefined,
});

const GUEST_COLUMNS: Record<keyof Guest, string> = {
  id: 'id',
  eventId: 'event_id',
  token: 'token',
  name: 'name',
  maxSeats: 'max_seats',
  status: 'status',
  seatsConfirmed: 'seats_confirmed',
  message: 'message',
  table: 'table_name',
  openedAt: 'opened_at',
  respondedAt: 'responded_at',
  checkedInAt: 'checked_in_at',
  createdAt: 'created_at',
  changes: 'rsvp_changes',
  changeSeen: 'change_seen',
};

function fromGuestPatch(patch: Partial<Guest>): Row {
  const row: Row = {};
  for (const [k, v] of Object.entries(patch)) {
    const col = GUEST_COLUMNS[k as keyof Guest];
    if (col) row[col] = v === undefined ? null : v;
  }
  return row;
}

function check<T>(res: { data: T; error: { message: string } | null }): T {
  if (res.error) throw new Error(`Supabase : ${res.error.message}`);
  return res.data;
}

export function supabaseStore(url: string, key: string): Store {
  const db: SupabaseClient = createClient(url, key, { auth: { persistSession: false } });

  return {
    async listEvents() {
      const rows = check(await db.from('events').select('*').order('created_at', { ascending: false }));
      return (rows ?? []).map(toEvent);
    },
    async getEvent(id) {
      const row = check(await db.from('events').select('*').eq('id', id).maybeSingle());
      return row ? toEvent(row) : null;
    },
    async getEventBySlug(slug) {
      const row = check(await db.from('events').select('*').eq('slug', slug).maybeSingle());
      return row ? toEvent(row) : null;
    },
    async getEventByClientToken(token) {
      const row = check(await db.from('events').select('*').eq('client_token', token).maybeSingle());
      return row ? toEvent(row) : null;
    },
    async createEvent(event) {
      const row = check(await db.from('events').insert(fromEvent(event)).select().single());
      return toEvent(row);
    },
    async updateEvent(id, patch) {
      const row = check(await db.from('events').update(fromEvent(patch)).eq('id', id).select().maybeSingle());
      return row ? toEvent(row) : null;
    },
    async listOrders() {
      const rows = check(await db.from('orders').select('*').order('created_at', { ascending: false }));
      return (rows ?? []).map(toOrder);
    },
    async getOrder(id) {
      const row = check(await db.from('orders').select('*').eq('id', id).maybeSingle());
      return row ? toOrder(row) : null;
    },
    async getOrderByRef(ref) {
      const row = check(await db.from('orders').select('*').eq('ref', ref).maybeSingle());
      return row ? toOrder(row) : null;
    },
    async createOrder(order) {
      const row = check(await db.from('orders').insert(fromOrder(order)).select().single());
      return toOrder(row);
    },
    async updateOrder(id, patch) {
      const row = check(await db.from('orders').update(fromOrder(patch)).eq('id', id).select().maybeSingle());
      return row ? toOrder(row) : null;
    },
    async listGuests(eventId) {
      const rows = check(await db.from('guests').select('*').eq('event_id', eventId).order('name'));
      return (rows ?? []).map(toGuest);
    },
    async countGuests(eventId) {
      const res = await db.from('guests').select('id', { count: 'exact', head: true }).eq('event_id', eventId);
      if (res.error) throw new Error(`Supabase : ${res.error.message}`);
      return res.count ?? 0;
    },
    async getGuest(id) {
      const row = check(await db.from('guests').select('*').eq('id', id).maybeSingle());
      return row ? toGuest(row) : null;
    },
    async getGuestByToken(token) {
      const row = check(await db.from('guests').select('*').eq('token', token).maybeSingle());
      return row ? toGuest(row) : null;
    },
    async insertGuests(guests) {
      if (guests.length === 0) return [];
      const rows = check(await db.from('guests').insert(guests.map((g) => fromGuestPatch(g))).select());
      return (rows ?? []).map(toGuest);
    },
    async updateGuest(id, patch) {
      const row = check(await db.from('guests').update(fromGuestPatch(patch)).eq('id', id).select().maybeSingle());
      return row ? toGuest(row) : null;
    },
    async deleteGuest(id) {
      check(await db.from('guests').delete().eq('id', id));
    },
    async checkInGuest(id, at) {
      // Mise à jour conditionnelle : si deux portes scannent en même temps, une seule gagne.
      const rows = check(
        await db.from('guests').update({ checked_in_at: at }).eq('id', id).is('checked_in_at', null).select('id'),
      );
      return (rows ?? []).length === 1;
    },
    // Comptes clients : colonnes en snake_case (password_hash…), comme les commandes
    async getAccount(id) {
      const row = check(await db.from('accounts').select('*').eq('id', id).maybeSingle());
      return row ? (toOrder(row) as unknown as Account) : null;
    },
    async getAccountByEmail(email) {
      const row = check(await db.from('accounts').select('*').eq('email', email.trim().toLowerCase()).maybeSingle());
      return row ? (toOrder(row) as unknown as Account) : null;
    },
    async getAccountByResetToken(tokenHash) {
      const row = check(await db.from('accounts').select('*').eq('reset_token_hash', tokenHash).maybeSingle());
      return row ? (toOrder(row) as unknown as Account) : null;
    },
    async createAccount(account) {
      const row = check(await db.from('accounts').insert(fromOrder(account as never)).select().single());
      return toOrder(row) as unknown as Account;
    },
    async updateAccount(id, patch) {
      const row = check(await db.from('accounts').update(fromOrder(patch as never)).eq('id', id).select().maybeSingle());
      return row ? (toOrder(row) as unknown as Account) : null;
    },
    async listEventsByClientEmail(email) {
      const e = email.trim().toLowerCase();
      if (!e) return [];
      // ilike sans joker : « _ » et « % » d'une adresse sont échappés, puis on revérifie l'égalité exacte
      const rows = check(await db.from('events').select('*').ilike('client_email', e.replace(/[\\%_]/g, (m) => `\\${m}`)).eq('is_demo', false));
      return (rows ?? [])
        .map(toEvent)
        .filter((x) => (x.clientEmail ?? '').trim().toLowerCase() === e)
        .sort((a, b) => a.content.date.localeCompare(b.content.date));
    },
  };
}
