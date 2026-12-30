import type { Metadata } from 'next';
import Link from 'next/link';
import { store } from '@/lib/store';
import { getPlan, formatAr } from '@/lib/plans';
import { EVENT_TYPE_LABELS, formatLongDate } from '@/lib/format';
import { TEMPLATE_META } from '@/lib/template-meta';
import { SITE, whatsappLink } from '@/lib/site';
import { checkOrderViewKey } from '@/lib/tokens';
import { isAdmin } from '@/lib/accounts';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Commande reçue — Blessed Invite', robots: { index: false } };

export default async function ThanksPage({ searchParams }: { searchParams: Promise<{ ref?: string; k?: string }> }) {
  const { ref, k = '' } = await searchParams;
  // Le détail (noms, date, lieu, total) n'est montré qu'avec la clé reçue à l'envoi de la commande (ou à l'admin)
  const allowed = !!ref && (checkOrderViewKey(ref, k) || (await isAdmin()));
  const order = allowed && ref ? await store.getOrderByRef(ref) : null;

  if (!order) {
    return (
      <main className="s-section">
        <div className="s-wrap s-thanks">
          <h1>Commande introuvable</h1>
          <p className="s-lead" style={{ margin: '0 auto 2rem' }}>
            Contactez-nous sur WhatsApp, nous retrouverons votre demande.
          </p>
          <a className="s-btn s-btn-gold" href={whatsappLink()} target="_blank" rel="noreferrer">
            WhatsApp
          </a>
        </div>
      </main>
    );
  }

  const plan = getPlan(order.plan);
  const message = `Bonjour Blessed Invite ! Je viens de passer la commande ${order.ref} (${plan.name}, ${EVENT_TYPE_LABELS[order.eventType]} de ${order.hosts.filter(Boolean).join(' & ')}, ${formatAr(order.total)}).`;
  const names = order.hosts.filter(Boolean).join(' & ');
  const templateName = TEMPLATE_META[order.template]?.name ?? 'À choisir ensemble';
  const eventDate = order.date ? new Date(`${order.date}T12:00:00`) : null;
  const daysLeft = eventDate ? Math.ceil((eventDate.getTime() - Date.now()) / 86400000) : null;
  const previewBy = SITE.deliveryDays ? addBusinessDays(new Date(order.createdAt), SITE.deliveryDays) : null;
  const shortDate = (d: Date) => d.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });

  const steps = [
    { title: 'Commande reçue', text: `Le ${shortDate(new Date(order.createdAt))}`, state: 'done' },
    { title: 'Écrivez-nous sur WhatsApp', text: 'Envoyez votre référence, vos photos et votre musique.', state: 'now' },
    { title: 'Votre aperçu', text: previewBy && previewBy > new Date() ? `Vers le ${shortDate(previewBy)}, sur WhatsApp.` : previewBy ? 'Très bientôt, sur WhatsApp.' : 'Sur WhatsApp, au délai convenu ensemble.', state: '' },
    { title: 'Validation et paiement', text: 'Vous validez l’invitation, puis vous payez.', state: '' },
    { title: 'Envoi à vos invités', text: 'Depuis votre espace personnel, en un toucher.', state: '' },
  ];

  return (
    <main className="s-section s-thanks-page" data-event={order.eventType}>
      <div className="s-wrap s-thanks">
        {/* L'enveloppe scellée, comme à l'envoi de la commande */}
        <svg className="s-sendfx-env s-thanks-env" viewBox="0 0 220 190" aria-hidden="true">
          <g transform="translate(10 60)">
            <rect className="env-back" width="200" height="124" rx="6" />
            <path className="env-flap-in" d="M0 0 L100 86 L200 0 Z" />
            <g className="env-letter">
              <rect x="16" y="6" width="168" height="112" rx="3" />
            </g>
            <path className="env-front" d="M0 124 V0 L100 80 L200 0 V124 Z" />
            <path className="env-flap" d="M0 0 L100 86 L200 0 Z" />
            <g className="env-seal">
              <circle cx="100" cy="86" r="16" />
              <text x="100" y="92" textAnchor="middle">
                B
              </text>
            </g>
          </g>
        </svg>
        <p className="s-kicker">Merci {order.clientName} !</p>
        <h1>
          Votre commande est <span className="s-acc-text">bien reçue</span>
        </h1>
        <p className="s-lead" style={{ margin: '0 auto' }}>
          Gardez précieusement votre numéro de commande :
        </p>
        <div className="s-ref">{order.ref}</div>

        {/* Ce qui a été commandé */}
        <div className="s-ty-card">
          <div className="s-ty-head">
            <div>
              <p className="s-ty-kicker">{EVENT_TYPE_LABELS[order.eventType]}</p>
              <p className="s-ty-names">{names}</p>
              {eventDate && (
                <p className="s-ty-when">
                  {formatLongDate(eventDate.toISOString())}
                  {order.city && ` · ${order.city}`}
                </p>
              )}
            </div>
            {daysLeft !== null && daysLeft > 0 && (
              <div className="s-ty-count" aria-label={`Plus que ${daysLeft} jours`}>
                <strong>{daysLeft}</strong>
                <span>jour{daysLeft > 1 ? 's' : ''} avant le grand jour</span>
              </div>
            )}
          </div>
          <dl className="s-ty-lines">
            <div>
              <dt>Modèle</dt>
              <dd>{templateName}</dd>
            </div>
            <div>
              <dt>Offre</dt>
              <dd>{plan.name}</dd>
            </div>
            {order.venueName && (
              <div>
                <dt>Lieu</dt>
                <dd>{order.venueName}</dd>
              </div>
            )}
            <div className="is-total">
              <dt>Total</dt>
              <dd>{formatAr(order.total)}</dd>
            </div>
          </dl>
        </div>

        {/* La suite, avec les dates */}
        <div className="s-ty-card">
          <h2>La suite</h2>
          <ol className="s-ty-steps">
            {steps.map((s, i) => (
              <li key={s.title} className={s.state ? `is-${s.state}` : ''}>
                <i aria-hidden="true">
                  {s.state === 'done' ? (
                    <svg viewBox="0 0 16 16" width="12" height="12">
                      <path d="M3.5 8.5l3 3 6-7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  ) : (
                    i + 1
                  )}
                </i>
                <span>
                  <strong>{s.title}</strong>
                  <small>{s.text}</small>
                </span>
              </li>
            ))}
          </ol>
          <a className="s-btn s-ty-wa" href={whatsappLink(message)} target="_blank" rel="noreferrer">
            <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
              <path
                fill="currentColor"
                d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2c-1.5 0-3-.4-4.3-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1-.7-.3-1.4-.7-2-1.3-.5-.5-1-1.1-1.3-1.7-.1-.2 0-.4.1-.5l.4-.4.3-.5v-.5l-.8-1.9c-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.4.1-.6.3-.6.6-.9 1.4-.9 2.2 0 .9.4 1.8 1 2.6 1.1 1.6 2.5 2.9 4.2 3.6 1.5.6 2.1.7 2.8.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.1-1.2l-.3-.1z"
              />
            </svg>
            Envoyer ma référence sur WhatsApp
          </a>
        </div>

        {/* Paiement : après validation de l'aperçu */}
        <details className="s-ty-card s-ty-pay">
          <summary>
            <span>
              <strong>Comment payer ?</strong>
              <small>Après validation de votre aperçu</small>
            </span>
          </summary>
          <div className="s-pay-methods">
            {SITE.paymentMethods.map((m) => (
              <div key={m.name} className="s-pay-method">
                <strong>{m.name}</strong>
                <span>{m.number}</span>
                <small>{m.holder}</small>
              </div>
            ))}
          </div>
          <p className="s-ty-note">
            Indiquez la référence <strong>{order.ref}</strong> dans le motif du paiement. Une question ? Écrivez-nous sur WhatsApp avant de payer.
          </p>
        </details>

        <div className="s-cta-actions">
          <Link className="s-btn s-btn-outline" href="/">
            Retour à l’accueil
          </Link>
        </div>
      </div>
    </main>
  );
}

/** Ajoute des jours ouvrés (lundi à vendredi) à une date */
function addBusinessDays(from: Date, days: number): Date {
  const d = new Date(from);
  let left = days;
  while (left > 0) {
    d.setDate(d.getDate() + 1);
    const wd = d.getDay();
    if (wd !== 0 && wd !== 6) left -= 1;
  }
  return d;
}
