import { NextResponse } from 'next/server';
import { store } from '@/lib/store';
import { currentAccount, hashPassword, passwordProblem, startSession, verifyPassword } from '@/lib/accounts';
import { clientIp, tooMany } from '@/lib/rate-limit';

/**
 * Changer son mot de passe : { current, next }.
 * Les autres appareils connectés sont déconnectés ; celui-ci reste connecté.
 */
export async function POST(req: Request) {
  const account = await currentAccount();
  if (!account) return NextResponse.json({ error: 'Session expirée : reconnectez-vous.' }, { status: 401 });
  if (tooMany(`mdp:${account.id}:${clientIp(req)}`, 6)) return NextResponse.json({ error: 'Trop d’essais : réessayez dans quelques minutes.' }, { status: 429 });

  const body = await req.json().catch(() => ({}));
  const current = String(body.current ?? '');
  const next = String(body.next ?? '');
  if (!verifyPassword(current, account.passwordHash)) return NextResponse.json({ error: 'Mot de passe actuel incorrect.', field: 'current' }, { status: 400 });
  const problem = passwordProblem(next);
  if (problem) return NextResponse.json({ error: problem, field: 'next' }, { status: 400 });
  if (verifyPassword(next, account.passwordHash)) return NextResponse.json({ error: 'Choisissez un mot de passe différent de l’actuel.', field: 'next' }, { status: 400 });

  const version = (account.sessionVersion ?? 0) + 1;
  await store.updateAccount(account.id, { passwordHash: hashPassword(next), sessionVersion: version, passwordChangedAt: new Date().toISOString(), resetTokenHash: undefined, resetExpiresAt: undefined });
  await startSession(account.id, version);
  return NextResponse.json({ ok: true });
}
