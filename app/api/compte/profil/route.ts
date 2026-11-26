import { NextResponse } from 'next/server';
import { store } from '@/lib/store';
import { currentAccount } from '@/lib/accounts';

/** Modifier son nom : { name }. L'e-mail ne change pas ici (il relie le compte à ses événements). */
export async function PATCH(req: Request) {
  const account = await currentAccount();
  if (!account) return NextResponse.json({ error: 'Session expirée : reconnectez-vous.' }, { status: 401 });
  const body = await req.json().catch(() => ({}));
  const name = String(body.name ?? '').trim().slice(0, 100);
  if (!name) return NextResponse.json({ error: 'Indiquez votre nom.', field: 'name' }, { status: 400 });
  await store.updateAccount(account.id, { name });
  return NextResponse.json({ ok: true });
}
