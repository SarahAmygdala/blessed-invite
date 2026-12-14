/**
 * Frein simple contre les essais de mots de passe et les envois en rafale (mémoire du serveur).
 * Suffisant pour un seul serveur ; avec plusieurs instances, prévoir un stockage partagé.
 */
const hits = new Map<string, number[]>();

export function tooMany(key: string, max = 8, windowMs = 15 * 60_000): boolean {
  const now = Date.now();
  const list = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  list.push(now);
  hits.set(key, list);
  // Ménage de temps en temps : la mémoire ne grossit pas sans fin
  if (hits.size > 5000) for (const [k, v] of hits) if (!v.some((t) => now - t < windowMs)) hits.delete(k);
  return list.length > max;
}

/**
 * Adresse IP du visiteur.
 * Le PREMIER élément de X-Forwarded-For est écrit par le visiteur lui-même (il peut en changer à chaque essai) :
 * on prend celui ajouté par notre propre proxy, compté depuis la fin (TRUSTED_PROXY_HOPS, 1 par défaut :
 * Vercel, Nginx, Caddy… placés directement devant le site).
 */
export function clientIp(req: Request): string {
  const list = (req.headers.get('x-forwarded-for') ?? '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  const hops = Math.max(1, Number(process.env.TRUSTED_PROXY_HOPS) || 1);
  return list[list.length - hops] || list[0] || req.headers.get('x-real-ip') || 'local';
}
