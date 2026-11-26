/**
 * Frein simple contre les essais de mots de passe en rafale (mémoire du serveur).
 * Suffisant pour un seul serveur ; avec plusieurs instances, prévoir un stockage partagé.
 */
const hits = new Map<string, number[]>();

export function tooMany(key: string, max = 8, windowMs = 15 * 60_000): boolean {
  const now = Date.now();
  const list = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  list.push(now);
  hits.set(key, list);
  return list.length > max;
}

export function clientIp(req: Request): string {
  return req.headers.get('x-forwarded-for')?.split(',')[0].trim() || req.headers.get('x-real-ip') || 'local';
}
