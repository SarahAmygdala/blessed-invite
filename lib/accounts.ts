import crypto from 'node:crypto';
import { cookies } from 'next/headers';
import { store } from '@/lib/store';
import { ADMIN_COOKIE, adminCookieValue } from '@/lib/auth';
import type { Account, EventRecord } from '@/lib/types';

/**
 * Comptes clients : e-mail + mot de passe, session dans un cookie signé.
 * Un compte voit tous les événements dont l'e-mail client est son adresse.
 */
export const CLIENT_COOKIE = 'bi_client';
const SESSION_DAYS = 30;
export const MIN_PASSWORD = 8;

const secret = () => process.env.TICKET_SECRET || 'demo-secret-a-changer';
export const normEmail = (e: string) => e.trim().toLowerCase();

// ---------- Mots de passe (scrypt, sel aléatoire) ----------
export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const [salt, hash] = stored.split(':');
  if (!salt || !hash) return false;
  const test = crypto.scryptSync(password, salt, 64);
  const expected = Buffer.from(hash, 'hex');
  return expected.length === test.length && crypto.timingSafeEqual(test, expected);
}

/** Règle simple et lisible pour le client */
export function passwordProblem(p: string): string | null {
  if (p.length < MIN_PASSWORD) return `Le mot de passe doit faire au moins ${MIN_PASSWORD} caractères.`;
  if (p.length > 200) return 'Mot de passe trop long.';
  if (!/[a-zA-Z]/.test(p) || !/\d/.test(p)) return 'Utilisez au moins une lettre et un chiffre.';
  return null;
}

// ---------- Session : <compte>.<version>.<expiration>.<signature> ----------
// La version suit Account.sessionVersion : changer le mot de passe déconnecte les autres appareils.
const sign = (v: string) => crypto.createHmac('sha256', secret()).update(`session:${v}`).digest('base64url');

export async function startSession(accountId: string, version = 0) {
  const exp = Date.now() + SESSION_DAYS * 86400000;
  const value = `${accountId}.${version}.${exp}`;
  (await cookies()).set(CLIENT_COOKIE, `${value}.${sign(value)}`, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: SESSION_DAYS * 86400,
  });
}

export async function endSession() {
  (await cookies()).delete(CLIENT_COOKIE);
}

async function readSession(): Promise<{ id: string; version: number } | null> {
  const raw = (await cookies()).get(CLIENT_COOKIE)?.value;
  if (!raw) return null;
  const i = raw.lastIndexOf('.');
  const value = raw.slice(0, i);
  const sig = raw.slice(i + 1);
  const expected = sign(value);
  if (sig.length !== expected.length || !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return null;
  const [id, version, exp] = value.split('.');
  return id && Number(exp) > Date.now() ? { id, version: Number(version) || 0 } : null;
}

export async function currentAccount(): Promise<Account | null> {
  const s = await readSession();
  if (!s) return null;
  const account = await store.getAccount(s.id);
  // Session ouverte avant le dernier changement de mot de passe : refusée
  return account && (account.sessionVersion ?? 0) === s.version ? account : null;
}

export async function isAdmin(): Promise<boolean> {
  return (await cookies()).get(ADMIN_COOKIE)?.value === (await adminCookieValue());
}

// ---------- Accès à un espace client ----------
/**
 * ok     : accès autorisé (démo, admin, ou propriétaire connecté)
 * setup  : personne n'a encore créé de compte pour cet événement → créer le mot de passe
 * login  : un compte existe → se connecter avec ce compte
 */
export type Access = { state: 'ok'; account: Account | null; viaAdmin?: boolean } | { state: 'setup' } | { state: 'login'; email: string };

export async function accessFor(event: EventRecord): Promise<Access> {
  if (event.isDemo) return { state: 'ok', account: null };
  const owner = event.clientEmail ? await store.getAccountByEmail(normEmail(event.clientEmail)) : null;
  const me = await currentAccount();
  if (owner && me?.id === owner.id) return { state: 'ok', account: me };
  if (await isAdmin()) return { state: 'ok', account: me, viaAdmin: true };
  if (!owner) return { state: 'setup' };
  return { state: 'login', email: owner.email };
}

// ---------- Jeton « mot de passe oublié » ----------
export const hashToken = (t: string) => crypto.createHash('sha256').update(t).digest('hex');
export const newResetToken = () => crypto.randomBytes(24).toString('base64url');
