import crypto from 'node:crypto';
import { appSecret } from './auth';

// Sans 0/O/1/I/L pour éviter les confusions si un code est lu à voix haute.
const ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';

export function newToken(length = 10): string {
  const bytes = crypto.randomBytes(length);
  let out = '';
  for (let i = 0; i < length; i++) out += ALPHABET[bytes[i] % ALPHABET.length];
  return out;
}

export function newId(): string {
  return crypto.randomUUID();
}

// Clé secrète du site : obligatoire en production (voir lib/auth.ts)
const secret = appSecret;

function sign(token: string): string {
  return crypto.createHmac('sha256', secret()).update(token).digest('base64url').slice(0, 12);
}

/**
 * Contenu du QR code d'un billet : "BI1.<token>.<signature>".
 * La signature empêche de fabriquer un faux billet en devinant un code.
 */
export function ticketPayload(token: string): string {
  return `BI1.${token}.${sign(token)}`;
}

/** Clé du lien public d'un reçu de paiement : /recu/<id commande>?k=<clé>. Impossible à deviner sans le secret. */
export function receiptKey(orderId: string): string {
  return sign(`recu:${orderId}`);
}

export function checkReceiptKey(orderId: string, key: string): boolean {
  const expected = receiptKey(orderId);
  return key.length === expected.length && crypto.timingSafeEqual(Buffer.from(key), Buffer.from(expected));
}

/** Clé de la page « commande reçue » : sans elle, connaître la référence BI-XXXXXX ne suffit pas pour voir la commande. */
export function orderViewKey(ref: string): string {
  return sign(`merci:${ref}`);
}

export function checkOrderViewKey(ref: string, key: string): boolean {
  const expected = orderViewKey(ref);
  return key.length === expected.length && crypto.timingSafeEqual(Buffer.from(key), Buffer.from(expected));
}

/** Autorisation d'envoi d'un fichier : seul un chemin donné par le site, pour cet usage et depuis moins de 3 h, est accepté. */
export function uploadTicket(folder: string, file: string, exp = Date.now() + 3 * 3600_000): string {
  return `${exp}.${sign(`fichier:${folder}:${file}:${exp}`)}`;
}

export function checkUploadTicket(folder: string, file: string, ticket: string): boolean {
  const exp = Number(ticket.split('.')[0]);
  if (!Number.isSafeInteger(exp) || exp < Date.now()) return false;
  const expected = uploadTicket(folder, file, exp);
  return ticket.length === expected.length && crypto.timingSafeEqual(Buffer.from(ticket), Buffer.from(expected));
}

export function readTicketPayload(payload: string): string | null {
  const parts = payload.trim().split('.');
  if (parts.length !== 3 || parts[0] !== 'BI1') return null;
  const [, token, sig] = parts;
  const expected = sign(token);
  if (sig.length !== expected.length) return null;
  return crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected)) ? token : null;
}
