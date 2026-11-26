import type { EventRecord, Guest, RsvpChange } from '@/lib/types';
import { eventTitle } from '@/lib/format';
import { getPlan } from '@/lib/plans';
import { SITE } from '@/lib/site';
import { changeSummary, tableImpact } from '@/lib/rsvp-changes';
import { EMAIL_RE, esc, sendEmail } from '@/lib/email';

/** Le client reçoit-il les alertes e-mail ? (adresse valide et alertes non coupées) */
export const alertsOn = (e: EventRecord) => !!e.clientEmail && EMAIL_RE.test(e.clientEmail) && e.emailAlerts !== false;

/**
 * Prévient le client par e-mail qu'un invité a changé sa réponse.
 * Ne bloque jamais la réponse de l'invité : toute erreur est seulement journalisée.
 */
export async function notifyRsvpChange(event: EventRecord, guest: Guest, change: RsvpChange, origin: string) {
  if (!alertsOn(event) || !event.clientToken || event.isDemo) return;
  const title = eventTitle(event.content.hosts);
  const plan = getPlan(event.plan);
  const summary = changeSummary(change);
  const impact = tableImpact(change, plan.tables);
  const space = `${origin}/espace/${event.clientToken}`;
  const link = impact ? `${space}/tables` : `${space}/invites?filtre=modifiees`;
  const color = change.to === 'no' ? '#b04a3a' : '#4f7a52';

  const subject = `${guest.name} ${summary} · ${title}`;
  const text = [
    `Bonjour ${event.clientName},`,
    '',
    `${guest.name} ${summary}.`,
    impact ?? '',
    guest.message ? `Son message : « ${guest.message} »` : '',
    '',
    `Voir dans votre espace : ${link}`,
    '',
    `${SITE.name}`,
  ]
    .filter((l, i, a) => l !== '' || a[i - 1] !== '')
    .join('\n');

  const html = `<!doctype html>
<html lang="fr"><body style="margin:0;background:#f3eee5;font-family:Helvetica,Arial,sans-serif;color:#2b2925">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="padding:24px 12px">
    <tr><td align="center">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;background:#fffdf8;border-radius:16px;border:1px solid #e9dfcc;overflow:hidden">
        <tr><td style="height:5px;background:#c9a46a"></td></tr>
        <tr><td style="padding:24px 26px 8px">
          <p style="margin:0;font-size:12px;letter-spacing:3px;text-transform:uppercase;color:#8c6d2f">${esc(SITE.name)}</p>
          <h1 style="margin:10px 0 0;font-size:20px;font-weight:600;line-height:1.3">Un invité a changé sa réponse</h1>
          <p style="margin:6px 0 0;font-size:14px;color:#7a7268">${esc(title)}</p>
        </td></tr>
        <tr><td style="padding:16px 26px">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#faf6ee;border-radius:12px;border-left:4px solid ${color}">
            <tr><td style="padding:14px 16px">
              <p style="margin:0;font-size:16px"><strong>${esc(guest.name)}</strong> ${esc(summary)}.</p>
              ${impact ? `<p style="margin:8px 0 0;font-size:14px;font-weight:600;color:#9a6a12">${esc(impact)}</p>` : ''}
              ${guest.message ? `<p style="margin:10px 0 0;font-size:14px;font-style:italic;color:#7a7268">« ${esc(guest.message)} »</p>` : ''}
            </td></tr>
          </table>
        </td></tr>
        <tr><td style="padding:4px 26px 26px">
          <a href="${esc(link)}" style="display:inline-block;padding:12px 22px;border-radius:999px;background:#0e0c0b;color:#f6f0e7;text-decoration:none;font-size:14px">${impact ? 'Voir le plan de table' : 'Voir mes invités'}</a>
          <p style="margin:18px 0 0;font-size:12px;line-height:1.5;color:#9a9186">Vous recevez cet e-mail car les alertes sont activées dans votre espace ${esc(SITE.name)}. Vous pouvez les couper depuis l’accueil de votre espace.</p>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body></html>`;

  const res = await sendEmail({ to: event.clientEmail!, subject, html, text });
  if (!res.ok) console.error(`[alerte e-mail] échec pour ${event.id} : ${res.error}`);
}
