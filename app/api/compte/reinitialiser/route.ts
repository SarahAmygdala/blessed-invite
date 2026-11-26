import { NextResponse } from 'next/server';
import { store } from '@/lib/store';
import { hashPassword, hashToken, passwordProblem, startSession } from '@/lib/accounts';

/** Nouveau mot de passe depuis le lien reçu par e-mail : { t, password } */
export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const token = String(body.t ?? '');
  const account = token ? await store.getAccountByResetToken(hashToken(token)) : null;
  if (!account || !account.resetExpiresAt || new Date(account.resetExpiresAt).getTime() < Date.now()) {
    return NextResponse.json({ error: 'Ce lien a expiré ou a déjà été utilisé. Refaites une demande.' }, { status: 400 });
  }
  const password = String(body.password ?? '');
  const problem = passwordProblem(password);
  if (problem) return NextResponse.json({ error: problem, field: 'password' }, { status: 400 });

  // Lien à usage unique ; les sessions ouvertes ailleurs avec l'ancien mot de passe sont fermées
  const version = (account.sessionVersion ?? 0) + 1;
  const now = new Date().toISOString();
  await store.updateAccount(account.id, { passwordHash: hashPassword(password), resetTokenHash: undefined, resetExpiresAt: undefined, lastLoginAt: now, passwordChangedAt: now, sessionVersion: version });
  await startSession(account.id, version);
  return NextResponse.json({ ok: true });
}
