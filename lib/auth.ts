// Utilisable à la fois dans le middleware (edge) et dans les routes (Node) : Web Crypto uniquement.
export const ADMIN_COOKIE = 'bi_admin';
/** Durée d'une session admin : courte, car un cookie admin volé donne accès à tout */
export const ADMIN_SESSION_DAYS = 7;

const isProd = () => process.env.NODE_ENV === 'production' && process.env.NEXT_PHASE !== 'phase-production-build';
const WEAK = new Set(['admin', 'change-moi', 'password', 'motdepasse']);

/**
 * Clé secrète du site (sessions clients, billets QR, reçus, sessions admin).
 * En production, une clé absente ou trop courte bloque tout plutôt que d'utiliser une clé connue de tous.
 */
export function appSecret(): string {
  const s = process.env.TICKET_SECRET ?? '';
  if (s.length >= 32) return s;
  if (isProd()) throw new Error('TICKET_SECRET manquant ou trop court (32 caractères minimum) : le site refuse de fonctionner sans clé secrète.');
  return 'demo-secret-a-changer';
}

/** Mot de passe admin. En production : obligatoire, 10 caractères minimum ; sinon l'admin reste fermé (null). */
export function adminPassword(): string | null {
  const p = process.env.ADMIN_PASSWORD ?? '';
  if (p.length >= 10 && !WEAK.has(p.toLowerCase())) return p;
  if (isProd()) {
    console.error('[admin] ADMIN_PASSWORD manquant ou trop faible (10 caractères minimum) : connexion admin désactivée.');
    return null;
  }
  return p || 'admin';
}

const enc = new TextEncoder();
const hex = (buf: ArrayBuffer) => Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, '0')).join('');

/** Signature HMAC ; la clé inclut le mot de passe admin : le changer déconnecte toutes les sessions admin. */
async function adminSign(value: string): Promise<string | null> {
  const password = adminPassword();
  if (!password) return null;
  const key = await crypto.subtle.importKey('raw', enc.encode(`admin:${appSecret()}:${password}`), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return hex(await crypto.subtle.sign('HMAC', key, enc.encode(value)));
}

/** Comparaison en temps constant (évite de deviner une valeur caractère par caractère) */
export function sameString(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

/** Nouveau cookie de session admin : "<expiration>.<aléa>.<signature>" */
export async function newAdminSession(): Promise<string | null> {
  const nonce = hex(crypto.getRandomValues(new Uint8Array(12)).buffer as ArrayBuffer);
  const value = `${Date.now() + ADMIN_SESSION_DAYS * 86400000}.${nonce}`;
  const sig = await adminSign(value);
  return sig ? `${value}.${sig}` : null;
}

/** Le cookie est-il une session admin valide et non expirée ? */
export async function isAdminSession(cookie: string | undefined): Promise<boolean> {
  if (!cookie) return false;
  const parts = cookie.split('.');
  if (parts.length !== 3) return false;
  const [exp, nonce, sig] = parts;
  if (!(Number(exp) > Date.now())) return false;
  const expected = await adminSign(`${exp}.${nonce}`);
  return !!expected && sameString(sig, expected);
}
