import { NextResponse } from 'next/server';
import { ADMIN_COOKIE, ADMIN_SESSION_DAYS, adminPassword, newAdminSession, sameString } from '@/lib/auth';
import { clientIp, tooMany } from '@/lib/rate-limit';

export async function POST(req: Request) {
  // Essais limités par adresse, et au total (au cas où l'attaquant change d'adresse)
  if (tooMany(`admin-login:${clientIp(req)}`, 8) || tooMany('admin-login:all', 40)) {
    return NextResponse.json({ error: 'Trop d’essais : réessayez dans 15 minutes.' }, { status: 429 });
  }
  const password = adminPassword();
  if (!password) return NextResponse.json({ error: 'Admin désactivé : mot de passe non configuré sur le serveur.' }, { status: 503 });

  const body = await req.json().catch(() => null);
  const session = sameString(String(body?.password ?? ''), password) ? await newAdminSession() : null;
  if (!session) {
    return NextResponse.json({ error: 'Mot de passe incorrect' }, { status: 401 });
  }
  const res = NextResponse.json({ ok: true });
  res.cookies.set(ADMIN_COOKIE, session, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: ADMIN_SESSION_DAYS * 86400,
  });
  return res;
}
