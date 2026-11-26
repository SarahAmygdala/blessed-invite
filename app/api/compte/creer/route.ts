import { NextResponse } from 'next/server';
import { store } from '@/lib/store';
import { findClientEvent } from '@/lib/espace';
import { hashPassword, normEmail, passwordProblem, startSession } from '@/lib/accounts';
import { EMAIL_RE } from '@/lib/email';
import { newId } from '@/lib/tokens';
import { clientIp, tooMany } from '@/lib/rate-limit';

/**
 * Première ouverture du lien de l'espace : le client crée son mot de passe.
 * { token, email?, name?, password } — l'e-mail est celui de la commande s'il est connu.
 * Le lien prouve que la personne est bien le client de cet événement.
 */
export async function POST(req: Request) {
  if (tooMany(`creer:${clientIp(req)}`, 10)) return NextResponse.json({ error: 'Trop d’essais : réessayez dans quelques minutes.' }, { status: 429 });
  const body = await req.json().catch(() => ({}));
  const event = await findClientEvent(String(body.token ?? ''));
  if (!event || event.isDemo) return NextResponse.json({ error: 'Lien invalide.' }, { status: 404 });

  const email = normEmail(event.clientEmail || String(body.email ?? ''));
  if (!EMAIL_RE.test(email)) return NextResponse.json({ error: 'Indiquez une adresse e-mail valide.', field: 'email' }, { status: 400 });
  const password = String(body.password ?? '');
  const problem = passwordProblem(password);
  if (problem) return NextResponse.json({ error: problem, field: 'password' }, { status: 400 });

  if (await store.getAccountByEmail(email)) {
    // Compte déjà existant pour cette adresse : il faut se connecter (l'événement y sera rattaché)
    return NextResponse.json({ error: 'Un compte existe déjà avec cette adresse : connectez-vous avec votre mot de passe.', login: true, email }, { status: 409 });
  }

  const account = await store.createAccount({
    id: newId(),
    email,
    name: String(body.name ?? '').trim().slice(0, 100) || event.clientName,
    passwordHash: hashPassword(password),
    createdAt: new Date().toISOString(),
    lastLoginAt: new Date().toISOString(),
  });
  // Événement sans e-mail (anciennes commandes) : il est rattaché à ce nouveau compte
  if (!event.clientEmail) await store.updateEvent(event.id, { clientEmail: email });
  await startSession(account.id);
  return NextResponse.json({ ok: true });
}
