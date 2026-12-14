import { NextResponse } from 'next/server';
import { store } from '@/lib/store';
import { findClientEvent } from '@/lib/espace';
import { normEmail, startSession, verifyPassword } from '@/lib/accounts';
import { clientIp, tooMany } from '@/lib/rate-limit';

/**
 * Connexion : { email, password, token? }.
 * Avec le lien d'un événement qui n'a pas encore d'e-mail, cet événement est rattaché au compte
 * (la personne possède le lien secret de l'espace).
 */
export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const email = normEmail(String(body.email ?? ''));
  if (tooMany(`login:${clientIp(req)}:${email}`) || tooMany(`login-ip:${clientIp(req)}`, 30) || (email && tooMany(`login-email:${email}`, 20))) {
    return NextResponse.json({ error: 'Trop d’essais : réessayez dans quelques minutes.' }, { status: 429 });
  }
  const account = email ? await store.getAccountByEmail(email) : null;
  // Même message si l'adresse est inconnue : on ne révèle pas quels e-mails ont un compte
  if (!account || !verifyPassword(String(body.password ?? ''), account.passwordHash)) {
    return NextResponse.json({ error: 'E-mail ou mot de passe incorrect.' }, { status: 401 });
  }

  if (body.token) {
    const event = await findClientEvent(String(body.token));
    if (event && !event.isDemo && !event.clientEmail) await store.updateEvent(event.id, { clientEmail: account.email });
    else if (event && !event.isDemo && normEmail(event.clientEmail ?? '') !== account.email) {
      return NextResponse.json({ error: `Cet événement est lié à un autre compte. Connectez-vous avec l’adresse utilisée lors de la commande.` }, { status: 403 });
    }
  }
  await store.updateAccount(account.id, { lastLoginAt: new Date().toISOString() });
  await startSession(account.id, account.sessionVersion ?? 0);
  return NextResponse.json({ ok: true });
}
