import fs from 'node:fs';
import path from 'node:path';
import type { Account, EventRecord, Guest, Order } from '@/lib/types';
import type { Store } from './types';
import { demoSeed } from './seed';

/**
 * Mode démo : tout est enregistré dans data/db.json.
 * Pratique pour développer sans compte Supabase. À ne pas utiliser en production
 * (Vercel n'a pas de disque permanent).
 */
const FILE = path.join(process.cwd(), 'data', 'db.json');

interface DB {
  events: EventRecord[];
  guests: Guest[];
  orders: Order[];
  accounts: Account[];
}

const lower = (s?: string) => (s ?? '').trim().toLowerCase();

function load(): DB {
  if (!fs.existsSync(FILE)) {
    fs.mkdirSync(path.dirname(FILE), { recursive: true });
    fs.writeFileSync(FILE, JSON.stringify(demoSeed(), null, 2));
  }
  // Une lecture peut tomber pendant une écriture : on réessaie brièvement plutôt que d'échouer
  let lastError: unknown;
  for (let attempt = 0; attempt < 5; attempt++) {
    try {
      const db = JSON.parse(fs.readFileSync(FILE, 'utf8')) as DB;
      db.orders ??= [];
      db.accounts ??= [];
      return db;
    } catch (e) {
      lastError = e;
      const until = Date.now() + 20 * (attempt + 1);
      while (Date.now() < until) {
        /* courte attente */
      }
    }
  }
  throw lastError;
}

/** Écriture atomique : fichier temporaire puis remplacement, pour ne jamais laisser un fichier à moitié écrit. */
function save(db: DB) {
  const tmp = `${FILE}.${process.pid}.${Date.now()}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(db, null, 2));
  try {
    fs.renameSync(tmp, FILE);
  } catch {
    // Windows peut refuser le remplacement si le fichier est ouvert en lecture : repli sur une écriture directe
    fs.writeFileSync(FILE, fs.readFileSync(tmp));
    fs.rmSync(tmp, { force: true });
  }
}

export const demoStore: Store = {
  async listEvents() {
    return load().events.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  },
  async getEvent(id) {
    return load().events.find((e) => e.id === id) ?? null;
  },
  async getEventBySlug(slug) {
    return load().events.find((e) => e.slug === slug) ?? null;
  },
  async getEventByClientToken(token) {
    return load().events.find((e) => e.clientToken && e.clientToken === token) ?? null;
  },
  async createEvent(event) {
    const db = load();
    db.events.push(event);
    save(db);
    return event;
  },
  async updateEvent(id, patch) {
    const db = load();
    const e = db.events.find((x) => x.id === id);
    if (!e) return null;
    Object.assign(e, patch);
    save(db);
    return e;
  },
  async listOrders() {
    return load().orders.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  },
  async getOrder(id) {
    return load().orders.find((o) => o.id === id) ?? null;
  },
  async getOrderByRef(ref) {
    return load().orders.find((o) => o.ref === ref) ?? null;
  },
  async createOrder(order) {
    const db = load();
    db.orders.push(order);
    save(db);
    return order;
  },
  async updateOrder(id, patch) {
    const db = load();
    const o = db.orders.find((x) => x.id === id);
    if (!o) return null;
    Object.assign(o, patch);
    save(db);
    return o;
  },
  async listGuests(eventId) {
    return load()
      .guests.filter((g) => g.eventId === eventId)
      .sort((a, b) => a.name.localeCompare(b.name, 'fr'));
  },
  async countGuests(eventId) {
    return load().guests.filter((g) => g.eventId === eventId).length;
  },
  async getGuest(id) {
    return load().guests.find((g) => g.id === id) ?? null;
  },
  async getGuestByToken(token) {
    return load().guests.find((g) => g.token === token) ?? null;
  },
  async insertGuests(guests) {
    const db = load();
    db.guests.push(...guests);
    save(db);
    return guests;
  },
  async updateGuest(id, patch) {
    const db = load();
    const g = db.guests.find((x) => x.id === id);
    if (!g) return null;
    Object.assign(g, patch);
    save(db);
    return g;
  },
  async deleteGuest(id) {
    const db = load();
    db.guests = db.guests.filter((g) => g.id !== id);
    save(db);
  },
  async checkInGuest(id, at) {
    const db = load();
    const g = db.guests.find((x) => x.id === id);
    if (!g || g.checkedInAt) return false;
    g.checkedInAt = at;
    save(db);
    return true;
  },
  async getAccount(id) {
    return load().accounts.find((a) => a.id === id) ?? null;
  },
  async getAccountByEmail(email) {
    return load().accounts.find((a) => a.email === lower(email)) ?? null;
  },
  async getAccountByResetToken(tokenHash) {
    return load().accounts.find((a) => a.resetTokenHash && a.resetTokenHash === tokenHash) ?? null;
  },
  async createAccount(account) {
    const db = load();
    db.accounts.push(account);
    save(db);
    return account;
  },
  async updateAccount(id, patch) {
    const db = load();
    const a = db.accounts.find((x) => x.id === id);
    if (!a) return null;
    Object.assign(a, patch);
    save(db);
    return a;
  },
  async listEventsByClientEmail(email) {
    const e = lower(email);
    if (!e) return [];
    return load()
      .events.filter((x) => !x.isDemo && lower(x.clientEmail) === e)
      .sort((a, b) => a.content.date.localeCompare(b.content.date));
  },
};
