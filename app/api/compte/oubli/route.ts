import { NextResponse } from 'next/server';
import { store } from '@/lib/store';
import { hashToken, newResetToken, normEmail } from '@/lib/accounts';
import { EMAIL_RE, esc, sendEmail } from '@/lib/email';
import { SITE, siteOrigin } from '@/lib/site';
import { clientIp, tooMany } from '@/lib/rate-limit';

/**
 * Mot de passe oublié : { email }. Envoie un lien valable 1 heure.
 * Réponse identique que le compte existe ou non (on ne révèle pas les adresses inscrites).
 */
export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const email = normEmail(String(body.email ?? ''));
  if (!EMAIL_RE.test(email)) return NextResponse.json({ error: 'Indiquez une adresse e-mail valide.' }, { status: 400 });
  if (tooMany(`oubli:${clientIp(req)}`, 5) || tooMany(`oubli:${email}`, 3)) {
    return NextResponse.json({ error: 'Trop de demandes : réessayez dans quelques minutes.' }, { status: 429 });
  }

  const account = await store.getAccountByEmail(email);
  if (account) {
    const token = newResetToken();
    await store.updateAccount(account.id, { resetTokenHash: hashToken(token), resetExpiresAt: new Date(Date.now() + 3600_000).toISOString() });
    const link = `${siteOrigin(req)}/compte/reinitialiser?t=${token}`;
    await sendEmail({
      to: account.email,
      subject: `Réinitialiser votre mot de passe · ${SITE.name}`,
      text: `Bonjour ${account.name},\n\nPour choisir un nouveau mot de passe, ouvrez ce lien (valable 1 heure) :\n${link}\n\nSi vous n’avez rien demandé, ignorez cet e-mail : votre mot de passe reste inchangé.\n\n${SITE.name}`,
      html: `<!doctype html><html lang="fr"><body style="margin:0;background:#f3eee5;font-family:Helvetica,Arial,sans-serif;color:#2b2925">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="padding:24px 12px"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:480px;background:#fffdf8;border-radius:16px;border:1px solid #e9dfcc">
<tr><td style="padding:26px">
<p style="margin:0;font-size:12px;letter-spacing:3px;text-transform:uppercase;color:#8c6d2f">${esc(SITE.name)}</p>
<h1 style="margin:10px 0 8px;font-size:20px;font-weight:600">Nouveau mot de passe</h1>
<p style="margin:0 0 18px;font-size:14px;line-height:1.5">Bonjour ${esc(account.name)}, cliquez sur le bouton pour choisir un nouveau mot de passe. Le lien est valable 1 heure.</p>
<a href="${esc(link)}" style="display:inline-block;padding:12px 22px;border-radius:999px;background:#0e0c0b;color:#f6f0e7;text-decoration:none;font-size:14px">Choisir un nouveau mot de passe</a>
<p style="margin:18px 0 0;font-size:12px;line-height:1.5;color:#9a9186">Si vous n’avez rien demandé, ignorez cet e-mail : votre mot de passe reste inchangé.</p>
</td></tr></table></td></tr></table></body></html>`,
    });
  }
  return NextResponse.json({ ok: true });
}
