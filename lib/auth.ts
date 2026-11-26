// Utilisable à la fois dans le middleware (edge) et dans les routes (Node) : Web Crypto uniquement.
export const ADMIN_COOKIE = 'bi_admin';

export function adminPassword(): string {
  return process.env.ADMIN_PASSWORD || 'admin';
}

export async function adminCookieValue(): Promise<string> {
  const data = new TextEncoder().encode(`blessed-invite:${adminPassword()}:${process.env.TICKET_SECRET ?? ''}`);
  const hash = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(hash))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}
