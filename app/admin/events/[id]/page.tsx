import Link from 'next/link';
import { notFound } from 'next/navigation';
import { store } from '@/lib/store';
import { getPlan, guestLimit, formatAr } from '@/lib/plans';
import { guestStats } from '@/lib/guests';
import { EVENT_TYPE_LABELS, eventTitle, formatLongDate } from '@/lib/format';
import { contentToForm } from '@/lib/invitation-form';
import { TEMPLATE_META } from '@/lib/template-meta';
import { ensureClientToken } from '@/lib/espace';
import { paymentInfo } from '@/lib/payments';
import GuestManager from './GuestManager';
import ShareLink from './ShareLink';
import AdvancedJson, { PublishBar } from './EventControls';
import ClientAccess from './ClientAccess';
import EditInvitation from '@/app/espace/[token]/invitation/EditInvitation';

export const dynamic = 'force-dynamic';

type Tab = 'apercu' | 'contenu' | 'invites';

export default async function EventAdminPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ onglet?: string }> }) {
  const { id } = await params;
  const { onglet } = await searchParams;
  const event = await store.getEvent(id);
  if (!event) notFound();

  const plan = getPlan(event.plan);
  const tab: Tab = onglet === 'contenu' ? 'contenu' : onglet === 'invites' && plan.perGuestLinks ? 'invites' : 'apercu';
  // Les événements créés avant l'espace client reçoivent leur code d'accès ici
  const clientToken = await ensureClientToken(event);
  const guests = plan.perGuestLinks ? await store.listGuests(event.id) : [];
  const stats = guestStats(guests);
  const limit = guestLimit(event);
  const pct = (n: number, d: number) => (d ? Math.round((n / d) * 100) : 0);
  const title = eventTitle(event.content.hosts);
  const days = Math.ceil((new Date(event.content.date).getTime() - Date.now()) / 86_400_000);
  const c = event.content;
  const order = event.orderId ? await store.getOrder(event.orderId) : null;

  // Ce qui manque encore sur l'invitation (aide à la relecture avant publication)
  const checks = [
    { label: 'Noms complets', ok: !!c.hostsFull?.some(Boolean) },
    { label: 'Programme', ok: c.program.length > 0 },
    { label: 'Photos', ok: (c.gallery?.length ?? 0) > 0 },
    { label: 'Musique', ok: !!c.musicUrl },
    { label: 'Dress code', ok: !!c.dressCode },
    { label: 'Date limite de réponse', ok: !plan.rsvp || !!c.rsvpDeadline },
  ];

  const tabs: { id: Tab; label: string; count?: number }[] = [
    { id: 'apercu', label: 'Vue d’ensemble' },
    { id: 'contenu', label: 'Contenu' },
    ...(plan.perGuestLinks ? [{ id: 'invites' as const, label: 'Invités', count: stats.invitations }] : []),
  ];
  const href = (t: Tab) => (t === 'apercu' ? `/admin/events/${event.id}` : `/admin/events/${event.id}?onglet=${t}`);

  return (
    <main className="wrap" style={{ paddingBottom: '3rem' }}>
      <nav className="adm-crumbs" aria-label="Fil d’Ariane">
        <Link href="/admin/evenements">Événements</Link>
        <span aria-hidden="true">/</span>
        <span>{title}</span>
      </nav>

      <div className="page-head adm-event-head">
        <div>
          <div style={{ display: 'flex', gap: '0.4rem', marginBottom: '0.4rem', flexWrap: 'wrap' }}>
            <span className={`badge badge-${plan.id}`}>{plan.name}</span>
            <span className="badge">{EVENT_TYPE_LABELS[event.type]}</span>
            <span className="badge">{TEMPLATE_META[event.template]?.name ?? event.template}</span>
          </div>
          <h1>{title}</h1>
          <p style={{ textTransform: 'capitalize' }}>
            {formatLongDate(c.date)} · {c.venue.name}
            {days >= 0 && <span className="adm-countdown">{days === 0 ? 'Aujourd’hui' : `J-${days}`}</span>}
          </p>
        </div>
        <div className="adm-head-actions">
          <Link className="btn" href={`/e/${event.slug}`} target="_blank">
            Voir l’invitation ↗
          </Link>
          {plan.qrTicket && (
            <Link className="btn btn-gold" href={`/admin/scan?event=${event.id}`}>
              Scanner les entrées
            </Link>
          )}
        </div>
      </div>

      <PublishBar
        eventId={event.id}
        status={event.status}
        isDemo={event.isDemo}
        order={order ? { id: order.id, ref: order.ref, remaining: paymentInfo(order).remaining, cancelled: order.status === 'cancelled' } : undefined}
      />

      <nav className="adm-tabs" aria-label="Sections de l’événement">
        {tabs.map((t) => (
          <Link key={t.id} href={href(t.id)} className={tab === t.id ? 'is-active' : ''} aria-current={tab === t.id ? 'page' : undefined}>
            {t.label}
            {t.count !== undefined && <span className="adm-tab-count">{t.count}</span>}
          </Link>
        ))}
      </nav>

      {tab === 'apercu' && (
        <>
          {plan.perGuestLinks && (
            <div className="stats">
              <div className="stat">
                <div className="stat-num">
                  {stats.invitations}
                  <small style={{ fontSize: '1rem', color: 'var(--muted)' }}> / {limit}</small>
                </div>
                <div className="stat-label">Invitations utilisées</div>
                <div className="progress">
                  <span style={{ width: `${pct(stats.invitations, limit)}%` }} />
                </div>
              </div>
              <div className="stat">
                <div className="stat-num">{stats.opened}</div>
                <div className="stat-label">Ont ouvert ({pct(stats.opened, stats.invitations)} %)</div>
              </div>
              <div className="stat">
                <div className="stat-num" style={{ color: 'var(--green)' }}>
                  {stats.yes}
                </div>
                <div className="stat-label">Présents · {stats.seatsYes} personnes</div>
              </div>
              <div className="stat">
                <div className="stat-num" style={{ color: 'var(--red)' }}>
                  {stats.no}
                </div>
                <div className="stat-label">Absents</div>
              </div>
              <div className="stat">
                <div className="stat-num">{stats.pending}</div>
                <div className="stat-label">Sans réponse</div>
              </div>
              {plan.qrTicket && (
                <div className="stat">
                  <div className="stat-num">{stats.checkedIn}</div>
                  <div className="stat-label">Entrés le jour J</div>
                </div>
              )}
            </div>
          )}

          <div className="two-col">
            <div className="card">
              <div className="label">Relecture de l’invitation</div>
              <ul className="adm-checks">
                {checks.map((x) => (
                  <li key={x.label} className={x.ok ? 'is-ok' : ''}>
                    <i aria-hidden="true">{x.ok ? '✓' : '!'}</i>
                    {x.label}
                    <span>{x.ok ? 'OK' : 'À compléter'}</span>
                  </li>
                ))}
              </ul>
              <Link className="btn btn-sm" href={href('contenu')}>
                Modifier le contenu
              </Link>
            </div>
            <div className="card">
              <div className="label">
                Commande {event.orderId && <Link href={`/admin/commandes/${event.orderId}`}>(voir)</Link>}
              </div>
              <p style={{ margin: 0 }}>
                Client : <strong>{event.clientName}</strong>
                {event.clientPhone && <span className="hint"> · {event.clientPhone}</span>}
              </p>
              <p style={{ margin: '0.2rem 0 0' }}>
                Offre {plan.name} : {formatAr(plan.price)}
                {event.extraGuests > 0 && ` + ${event.extraGuests} invitations supplémentaires`}
              </p>
              <p className="hint">{plan.tagline}</p>
              <div className="label" style={{ marginTop: '1rem' }}>
                {plan.perGuestLinks ? 'Lien général (sans RSVP)' : 'Lien à partager'}
              </div>
              <ShareLink path={`/e/${event.slug}`} />
              <p className="hint">
                {plan.perGuestLinks
                  ? 'Chaque invité doit recevoir son lien personnel (onglet Invités) pour confirmer.'
                  : 'Le client partage ce lien unique sur WhatsApp, Facebook, SMS…'}
              </p>
            </div>
          </div>

          <ClientAccess
            token={clientToken}
            clientName={event.clientName}
            clientPhone={event.clientPhone}
            title={title}
            eventId={event.id}
            clientEmail={event.clientEmail}
            emailAlerts={event.emailAlerts}
            rsvp={plan.rsvp && !event.isDemo}
          />
        </>
      )}

      {tab === 'contenu' && (
        <>
          <EditInvitation
            mode="admin"
            initial={contentToForm(c)}
            saveUrl={`/api/admin/events/${event.id}`}
            uploadUrl="/api/admin/upload"
            invitationPath={`/e/${event.slug}`}
            hasRsvp={plan.rsvp}
            demo={false}
            templates={Object.entries(TEMPLATE_META).map(([tid, t]) => ({ id: tid, name: t.name }))}
            template={event.template}
            eventType={event.type}
          />
          <AdvancedJson key={JSON.stringify(c)} eventId={event.id} content={c} />
        </>
      )}

      {tab === 'invites' && (
        <GuestManager
          eventId={event.id}
          slug={event.slug}
          title={title}
          guests={guests}
          showTables={plan.tables}
          showTickets={plan.qrTicket}
          remaining={limit - stats.invitations}
        />
      )}
    </main>
  );
}
