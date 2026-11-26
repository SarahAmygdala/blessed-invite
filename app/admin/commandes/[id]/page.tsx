import Link from 'next/link';
import { notFound } from 'next/navigation';
import { store } from '@/lib/store';
import { EXTRA_PACKS, extraGuestsOf, getPlan, formatAr } from '@/lib/plans';
import { EVENT_TYPE_LABELS, eventTitle, formatDateTime, formatLongDate } from '@/lib/format';
import { TEMPLATE_META } from '@/lib/template-meta';
import { whatsappLink } from '@/lib/site';
import { formatPayDate, paymentInfo } from '@/lib/payments';
import { receiptKey } from '@/lib/tokens';
import { PaymentBadge, StatusBadge } from '@/components/admin/OrderBadges';
import OrderActions, { InvitationCard } from './OrderActions';
import PaymentPanel from './PaymentPanel';
import './order.css';

export const dynamic = 'force-dynamic';

function Thumbs({ urls }: { urls: string[] }) {
  return (
    <span className="od-thumbs">
      {urls.map((u) => (
        <a key={u} href={u} target="_blank" rel="noreferrer">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={u} alt="" />
        </a>
      ))}
    </span>
  );
}

type Row = [string, React.ReactNode];

/** Une section d'informations : les lignes vides sont masquées, et la section entière si tout est vide. */
function InfoSection({ title, rows }: { title: string; rows: Row[] }) {
  const filled = rows.filter(([, v]) => v !== undefined && v !== '' && v !== null);
  if (!filled.length) return null;
  return (
    <section className="od-info">
      <h3>{title}</h3>
      <dl>
        {filled.map(([k, v]) => (
          <div key={k}>
            <dt>{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

/**
 * Fiche commande : à gauche le travail à faire (avancement, paiement, contenu demandé),
 * à droite les repères (client, montant, invitation, historique), qui restent visibles au défilement.
 */
export default async function OrderDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const o = await store.getOrder(id);
  if (!o) notFound();
  const plan = getPlan(o.plan);
  const phone = o.clientPhone.replace(/\D/g, '').replace(/^0/, '261');
  const pay = paymentInfo(o);
  const event = o.eventId ? await store.getEvent(o.eventId) : null;
  const eventDate = `${o.date}T12:00:00+03:00`;
  const days = Math.ceil((new Date(eventDate).getTime() - Date.now()) / 86_400_000);

  // Historique : ce qui s'est passé sur la commande, dans l'ordre
  const history = [
    { at: o.createdAt, label: 'Commande reçue depuis le site' },
    ...(o.payments ?? []).map((p, i, all) => ({
      at: `${p.at}T12:00:00`,
      label: `${i === all.length - 1 && pay.state === 'paid' ? (all.length > 1 ? 'Solde' : 'Paiement complet') : i === 0 ? 'Avance' : 'Versement'} de ${formatAr(p.amount)}${p.method ? ` (${p.method})` : ''}`,
      day: true,
    })),
    ...(!o.payments?.length && pay.state === 'paid' && o.paidAt ? [{ at: `${o.paidAt}T12:00:00`, label: 'Marquée payée', day: true }] : []),
    ...(event ? [{ at: event.createdAt, label: 'Invitation créée' }] : []),
    ...(o.deliveredAt ? [{ at: o.deliveredAt, label: 'Invitation publiée · commande livrée' }] : []),
  ].sort((a, b) => a.at.localeCompare(b.at)) as { at: string; label: string; day?: boolean }[];

  return (
    <main className="wrap od" style={{ paddingBottom: '3rem' }}>
      <nav className="adm-crumbs" aria-label="Fil d’Ariane">
        <Link href="/admin/commandes">Commandes</Link>
        <span aria-hidden="true">/</span>
        <span>{o.ref}</span>
      </nav>

      <header className="od-head">
        <div>
          <div className="od-badges">
            <StatusBadge status={o.status} />
            <PaymentBadge order={o} />
            <span className={`badge badge-${o.plan}`}>{plan.name}</span>
          </div>
          <h1>
            {o.hosts.join(' & ')} <span className="od-ref">{o.ref}</span>
          </h1>
          <p>
            {EVENT_TYPE_LABELS[o.eventType]} · {formatLongDate(eventDate)} à {o.time} · {o.city}
            {days >= 0 && <span className="adm-countdown">{days === 0 ? 'Aujourd’hui' : `J-${days}`}</span>}
          </p>
        </div>
      </header>

      <div className="od-grid">
        <div className="od-main">
          <OrderActions orderId={o.id} status={o.status} remaining={pay.remaining} />

          <PaymentPanel
            orderId={o.id}
            total={o.total}
            payments={o.payments ?? []}
            info={pay}
            cancelled={o.status === 'cancelled'}
            receiptPath={`/recu/${o.id}?k=${receiptKey(o.id)}`}
            orderRef={o.ref}
            clientName={o.clientName}
            clientWhatsapp={phone}
          />

          <section className="card od-content">
            <h2 className="od-card-title">Contenu demandé pour l’invitation</h2>
            <InfoSection
              title="L’événement"
              rows={[
                ['Prénoms', o.hosts.join(' & ')],
                ['Noms complets', o.hostsFull?.filter(Boolean).join(' & ') || undefined],
                ['Date', `${formatLongDate(eventDate)} à ${o.time}`],
                ['Lieu', [o.venueName, o.venueAddress, o.city].filter(Boolean).join(' — ')],
                ['Modèle', o.template === 'a-definir' ? 'À conseiller' : (TEMPLATE_META[o.template]?.name ?? o.template)],
                ['Invitations prévues', o.guestEstimate ? `${o.guestEstimate} foyers` : undefined],
              ]}
            />
            <InfoSection
              title="Textes"
              rows={[
                ['Message', o.inviteMessage],
                ['Citation', o.quoteText ? `« ${o.quoteText} »${o.quoteAuthor ? ` — ${o.quoteAuthor}` : ''}` : undefined],
                ['Programme', o.programText],
                ['Histoire', o.storyText],
                ['Famille', o.family?.length ? o.family.map((f) => `${f.role} : ${f.names}`).join('\n') : undefined],
                ['Cadeaux', o.giftsText],
              ]}
            />
            <InfoSection
              title="Style et médias"
              rows={[
                ['Dress code', o.dressCode],
                [
                  'Palette',
                  o.dressCodeColors?.length ? (
                    <span className="od-swatches">
                      {o.dressCodeColors.map((c) => (
                        <span key={c} title={c} style={{ background: c }} />
                      ))}
                    </span>
                  ) : undefined,
                ],
                ['Photos tenue', o.dressCodePhotos?.length ? <Thumbs urls={o.dressCodePhotos} /> : undefined],
                ['Photos', o.photos?.length ? <Thumbs urls={o.photos} /> : undefined],
                [
                  'Musique',
                  o.musicUrl ? (
                    <span className="od-music">
                      {o.musicTitle && <span>{o.musicTitle}</span>}
                      <audio controls preload="none" src={o.musicUrl} />
                      <a href={o.musicUrl} download>
                        Télécharger
                      </a>
                    </span>
                  ) : o.musicTitle ? (
                    `Souhaitée : ${o.musicTitle} (aucun fichier envoyé)`
                  ) : undefined,
                ],
              ]}
            />
            <InfoSection title="Remarques du client" rows={[['Remarques', o.notes]]} />
          </section>
        </div>

        <aside className="od-side">
          <section className="card od-card">
            <h2 className="od-card-title">Client</h2>
            <p className="od-client">
              <strong>{o.clientName}</strong>
              <a href={`tel:${o.clientPhone.replace(/\s/g, '')}`}>{o.clientPhone}</a>
              {o.clientEmail && <a href={`mailto:${o.clientEmail}`}>{o.clientEmail}</a>}
            </p>
            <div className="od-btns">
              <a className="btn btn-sm pp-wa" href={whatsappLink(`Bonjour ${o.clientName}, merci pour votre commande ${o.ref} chez Blessed Invite !`, phone)} target="_blank" rel="noreferrer">
                WhatsApp
              </a>
              <a className="btn btn-sm" href={`tel:${o.clientPhone.replace(/\s/g, '')}`}>
                Appeler
              </a>
            </div>
          </section>

          <section className={`card od-card ord-amount is-${pay.state}`}>
            <h2 className="od-card-title">Montant</h2>
            <ul className="od-lines">
              <li>
                <span>Offre {plan.name}</span>
                <b>{formatAr(plan.price)}</b>
              </li>
              {o.packs100 > 0 && (
                <li>
                  <span>
                    {o.packs100} × +{EXTRA_PACKS[0].guests}
                  </span>
                  <b>{formatAr(o.packs100 * EXTRA_PACKS[0].price)}</b>
                </li>
              )}
              {o.packs200 > 0 && (
                <li>
                  <span>
                    {o.packs200} × +{EXTRA_PACKS[1].guests}
                  </span>
                  <b>{formatAr(o.packs200 * EXTRA_PACKS[1].price)}</b>
                </li>
              )}
              <li className="od-total">
                <span>Total</span>
                <b>{formatAr(o.total)}</b>
              </li>
            </ul>
            {plan.perGuestLinks && <p className="od-muted">Capacité : {plan.includedGuests + extraGuestsOf(o.packs100, o.packs200)} invitations</p>}
          </section>

          <InvitationCard orderId={o.id} event={event ? { id: event.id, slug: event.slug, live: event.status === 'live', title: eventTitle(event.content.hosts) } : undefined} />

          <section className="card od-card">
            <h2 className="od-card-title">Historique</h2>
            <ol className="od-history">
              {history.map((h, i) => (
                <li key={i}>
                  <span>{h.label}</span>
                  <small>{h.day ? formatPayDate(h.at, true) : formatDateTime(h.at)}</small>
                </li>
              ))}
            </ol>
          </section>
        </aside>
      </div>
    </main>
  );
}
