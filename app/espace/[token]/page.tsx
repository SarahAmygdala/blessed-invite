import Link from 'next/link';
import { notFound } from 'next/navigation';
import { store } from '@/lib/store';
import { getClientEvent } from '@/lib/espace';
import { getPlan, guestLimit } from '@/lib/plans';
import { guestStats } from '@/lib/guests';
import { EVENT_TYPE_LABELS, eventTitle, formatLongDate } from '@/lib/format';
import type { Guest } from '@/lib/types';
import { changeItems, changeSummary } from '@/lib/rsvp-changes';
import ShareBox from './ShareBox';
import ChangesAlert from './ChangesAlert';
import EmailAlerts from '@/components/ui/EmailAlerts';
import Countdown from './Countdown';

export const dynamic = 'force-dynamic';

/** Anneau de progression (0 → 1). */
function Ring({ value, label, tone = 'gold' }: { value: number; label: string; tone?: 'gold' | 'green' }) {
  const r = 26;
  const c = 2 * Math.PI * r;
  const v = Math.max(0, Math.min(1, value));
  return (
    <svg viewBox="0 0 64 64" className={`db-ring is-${tone}`} role="img" aria-label={label}>
      <circle cx="32" cy="32" r={r} className="db-ring-track" />
      <circle cx="32" cy="32" r={r} className="db-ring-value" strokeDasharray={`${v * c} ${c}`} />
      <text x="32" y="37" textAnchor="middle">
        {Math.round(v * 100)}%
      </text>
    </svg>
  );
}

/** « il y a 3 h », « hier », « le 12 mars » */
function ago(iso: string, now: number) {
  const s = Math.max(0, (now - new Date(iso).getTime()) / 1000);
  if (s < 60) return 'à l’instant';
  if (s < 3600) return `il y a ${Math.floor(s / 60)} min`;
  if (s < 86400) return `il y a ${Math.floor(s / 3600)} h`;
  if (s < 172800) return 'hier';
  if (s < 7 * 86400) return `il y a ${Math.floor(s / 86400)} jours`;
  return `le ${new Date(iso).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })}`;
}

type Activity = { at: string; kind: 'yes' | 'no' | 'open'; guest: Guest };

export default async function EspaceHome({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const event = await getClientEvent(token);
  // Pas d'accès (non connecté) : le layout affiche la création du mot de passe ou la connexion
  if (!event) return null;

  const plan = getPlan(event.plan);
  const base = `/espace/${token}`;
  const c = event.content;
  const title = eventTitle(c.hosts);
  const live = event.status === 'live';
  const draft = event.status === 'draft' && !event.isDemo;

  const hero = (next?: { label: string; hint: string; href: string; cta: string }) => (
    <section className="db-hero">
      <div className="db-hero-main">
        <p className="db-kicker">
          {EVENT_TYPE_LABELS[event.type]} · Offre {plan.name}
        </p>
        <h2>{c.hosts.join(' & ')}</h2>
        <p className="db-meta">
          <span style={{ textTransform: 'capitalize' }}>{formatLongDate(c.date)}</span>
          <span aria-hidden="true">·</span>
          <span>{c.venue.name}</span>
        </p>
        <span className={`db-status ${live ? 'is-live' : ''}`}>
          <i aria-hidden="true" />
          {live ? 'Invitation en ligne' : 'Invitation en préparation'}
        </span>
      </div>
      <Countdown date={c.date} />
      {next && (
        <Link href={next.href} className="db-next">
          <span className="db-next-tag">Prochaine étape</span>
          <span className="db-next-text">
            <strong>{next.label}</strong>
            <small>{next.hint}</small>
          </span>
          <span className="db-next-cta">{next.cta} →</span>
        </Link>
      )}
    </section>
  );

  // ---- Offre Essentiel : un seul lien à partager ----
  if (!plan.perGuestLinks) {
    return (
      <>
        {draft
          ? hero({ label: 'Vérifiez votre invitation', hint: 'Le partage sera possible dès sa publication', href: `${base}/invitation`, cta: 'Vérifier' })
          : hero({ label: 'Partagez votre invitation', hint: 'Un seul lien pour tous vos invités', href: `/e/${event.slug}`, cta: 'Voir' })}
        <div className="db-grid">
          <section className="cs-card">
            <h3 className="cs-card-title">Votre lien d’invitation</h3>
            <ShareBox path={`/e/${event.slug}`} title={title} draft={draft} />
          </section>
          <section className="cs-card">
            <h3 className="cs-card-title">Raccourcis</h3>
            <div className="db-links">
              <Link href={`${base}/invitation`}>
                <i aria-hidden="true">✎</i>
                <span>
                  <strong>Modifier mon invitation</strong>
                  <small>Date, lieu, programme, photos, musique…</small>
                </span>
              </Link>
              <a href={`/e/${event.slug}`} target="_blank" rel="noreferrer">
                <i aria-hidden="true">↗</i>
                <span>
                  <strong>Voir mon invitation</strong>
                  <small>Comme vos invités la voient</small>
                </span>
              </a>
            </div>
          </section>
        </div>
      </>
    );
  }

  // ---- Offres RSVP / Premium ----
  const guests = await store.listGuests(event.id);
  const s = guestStats(guests);
  const limit = guestLimit(event);
  const answered = s.yes + s.no;
  const notOpened = guests.filter((g) => !g.openedAt).length;
  const openedPending = guests.filter((g) => g.openedAt && g.status === 'pending').length;
  const tables = event.tables ?? [];
  const tableNames = new Set(tables.map((t) => t.name));
  const seatedSeats = guests.filter((g) => g.status === 'yes' && g.table && tableNames.has(g.table)).reduce((n, g) => n + g.seatsConfirmed, 0);
  const unplaced = guests.filter((g) => g.status === 'yes' && !(g.table && tableNames.has(g.table))).length;
  const invitedSeats = guests.reduce((n, g) => n + g.maxSeats, 0);

  // Activité récente : réponses et ouvertures, de la plus récente à la plus ancienne
  const now = Date.now();
  const activity: Activity[] = [
    ...guests.filter((g) => g.respondedAt && g.status !== 'pending').map((g) => ({ at: g.respondedAt!, kind: g.status as 'yes' | 'no', guest: g })),
    ...guests.filter((g) => g.openedAt && g.status === 'pending').map((g) => ({ at: g.openedAt!, kind: 'open' as const, guest: g })),
  ]
    .sort((a, b) => b.at.localeCompare(a.at))
    .slice(0, 7);

  const steps = [
    { label: 'Vérifiez votre invitation', hint: 'Date, lieu, programme, photos', done: true, href: `${base}/invitation`, cta: 'Vérifier' },
    { label: 'Ajoutez vos invités', hint: `${s.invitations} invitation(s) sur ${limit}`, done: s.invitations > 0, href: `${base}/invites`, cta: 'Ajouter' },
    // Avant publication, l'envoi est bloqué : l'étape « publication » passe devant
    ...(draft ? [{ label: 'Publication de votre invitation', hint: 'Notre équipe la met en ligne : l’envoi sera possible ensuite', done: false, href: `${base}/invitation`, cta: 'Aperçu' }] : []),
    { label: 'Envoyez les invitations', hint: notOpened ? `${notOpened} pas encore ouverte(s)` : 'Toutes ouvertes', done: s.invitations > 0 && notOpened === 0, href: `${base}/invites?filtre=a-envoyer`, cta: 'Envoyer' },
    { label: 'Obtenez toutes les réponses', hint: `${answered} réponse(s) sur ${s.invitations}`, done: s.invitations > 0 && s.pending === 0, href: `${base}/invites?filtre=attente`, cta: 'Relancer' },
    ...(plan.tables ? [{ label: 'Placez vos invités à table', hint: unplaced ? `${unplaced} présent(s) à placer` : 'Tout le monde est placé', done: s.yes > 0 && unplaced === 0, href: `${base}/tables`, cta: 'Placer' }] : []),
    ...(plan.qrTicket ? [{ label: 'Jour J : scannez les billets', hint: 'Depuis l’onglet Jour J', done: s.checkedIn > 0, href: `${base}/jour-j`, cta: 'Ouvrir' }] : []),
  ];
  const doneSteps = steps.filter((x) => x.done).length;
  const next = steps.find((x) => !x.done);

  const changes = changeItems(guests, plan.tables, now);

  return (
    <>
      {hero(next)}

      {/* Invités qui ont changé d'avis : reste affiché jusqu'à « C'est noté » */}
      <ChangesAlert token={token} items={changes} tablesHref={plan.tables ? `${base}/tables` : undefined} demo={!!event.isDemo} />

      {/* Le parcours, de la vérification au Jour J : ce qui est fait, ce qu'il reste */}
      <section className="db-journey" aria-label="Vos étapes">
        <div className="db-journey-head">
          <h3>Votre parcours</h3>
          <span>
            {doneSteps === steps.length ? 'Tout est fait, bravo !' : `${doneSteps} étape${doneSteps > 1 ? 's' : ''} sur ${steps.length} terminée${doneSteps > 1 ? 's' : ''}`}
          </span>
        </div>
        <div className="db-journey-bar" aria-hidden="true">
          <i style={{ width: `${(doneSteps / steps.length) * 100}%` }} />
        </div>
        <ol>
          {steps.map((st, i) => (
            <li key={st.label} className={st.done ? 'is-done' : st === next ? 'is-next' : ''}>
              <Link href={st.href}>
                <span className="db-journey-dot">
                  {st.done ? (
                    <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
                      <path d="M3.5 8.5l3 3 6-7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  ) : (
                    i + 1
                  )}
                </span>
                <strong>{st.label}</strong>
                <small>{st.hint}</small>
                {st === next && <em>{st.cta} →</em>}
              </Link>
            </li>
          ))}
        </ol>
      </section>

      {/* Indicateurs */}
      <section className="db-kpis" aria-label="Chiffres clés">
        <Link href={`${base}/invites?filtre=attente`} className="db-kpi is-k1">
          <Ring value={s.invitations ? answered / s.invitations : 0} label="Taux de réponse" tone="green" />
          <div>
            <span className="db-kpi-label">Qui a répondu ?</span>
            <strong>
              {answered}
              <small> / {s.invitations}</small>
            </strong>
            <span className="db-kpi-sub">
              <b className="is-yes">{s.yes} oui</b> · <b className="is-no">{s.no} non</b> · {s.pending} en attente
            </span>
          </div>
        </Link>
        <Link href={`${base}/invites?filtre=presents`} className="db-kpi is-k2">
          <span className="db-kpi-icon" aria-hidden="true">
            ♥
          </span>
          <div>
            <span className="db-kpi-label">Combien viennent ?</span>
            <strong>{s.seatsYes}</strong>
            <span className="db-kpi-sub">sur {invitedSeats} place(s) proposée(s)</span>
          </div>
        </Link>
        <Link href={`${base}/invites?filtre=a-envoyer`} className="db-kpi is-k3">
          <Ring value={s.invitations ? s.opened / s.invitations : 0} label="Invitations ouvertes" />
          <div>
            <span className="db-kpi-label">Qui l’a ouverte ?</span>
            <strong>
              {s.opened}
              <small> / {s.invitations}</small>
            </strong>
            <span className="db-kpi-sub">{notOpened ? `${notOpened} à envoyer ou relancer` : 'Tout le monde l’a ouverte'}</span>
          </div>
        </Link>
        {plan.tables ? (
          <Link href={`${base}/tables`} className="db-kpi is-k4">
            <Ring value={s.seatsYes ? seatedSeats / s.seatsYes : 0} label="Personnes placées à table" />
            <div>
              <span className="db-kpi-label">Qui est placé ?</span>
              <strong>
                {seatedSeats}
                <small> / {s.seatsYes}</small>
              </strong>
              <span className="db-kpi-sub">
                {tables.length} table{tables.length > 1 ? 's' : ''} · {tables.reduce((n, t) => n + t.seats, 0)} places
              </span>
            </div>
          </Link>
        ) : (
          <Link href={`${base}/invites`} className="db-kpi is-k4">
            <Ring value={s.invitations / limit} label="Invitations utilisées" />
            <div>
              <span className="db-kpi-label">Invitations utilisées</span>
              <strong>
                {s.invitations}
                <small> / {limit}</small>
              </strong>
              <span className="db-kpi-sub">{limit - s.invitations} restante(s)</span>
            </div>
          </Link>
        )}
      </section>

      <div className="db-grid">
        {/* Activité */}
        <section className="cs-card">
          <div className="cs-card-head">
            <h3 className="cs-card-title">Activité récente</h3>
            <Link href={`${base}/invites`} className="db-more">
              Tous les invités →
            </Link>
          </div>
          {activity.length === 0 ? (
            <div className="db-empty">
              <span aria-hidden="true">✉</span>
              <p>
                {draft && s.invitations
                  ? 'Vous pourrez envoyer les invitations dès la publication : les ouvertures et réponses apparaîtront ici.'
                  : s.invitations
                    ? 'Dès que vos invités ouvriront leur invitation ou répondront, vous le verrez ici.'
                    : 'Ajoutez vos invités puis envoyez-leur leur lien : leurs réponses apparaîtront ici.'}
              </p>
              {!(draft && s.invitations) && (
                <Link className="cs-btn cs-btn-dark cs-btn-sm" href={`${base}/invites`}>
                  {s.invitations ? 'Envoyer les invitations' : 'Ajouter mes invités'}
                </Link>
              )}
            </div>
          ) : (
            <ol className="db-feed">
              {activity.map((a) => {
                // Réponse modifiée : on le dit clairement plutôt qu'une simple « nouvelle » réponse
                const last = a.guest.changes?.[a.guest.changes.length - 1];
                const change = a.kind !== 'open' && last && last.at === a.at ? last : null;
                return (
                <li key={`${a.guest.id}-${a.kind}`} className={`is-${a.kind} ${change ? 'is-change' : ''}`}>
                  <span className="db-feed-dot" aria-hidden="true">
                    {change ? '↻' : a.kind === 'yes' ? '✓' : a.kind === 'no' ? '×' : '◉'}
                  </span>
                  <div>
                    <p>
                      <strong>{a.guest.name}</strong>{' '}
                      {change
                        ? changeSummary(change)
                        : a.kind === 'yes'
                          ? `sera présent${a.guest.seatsConfirmed > 1 ? `s (${a.guest.seatsConfirmed} pers.)` : ''}`
                          : a.kind === 'no'
                            ? 'ne pourra pas venir'
                            : 'a ouvert son invitation'}
                      {change && <span className="db-feed-tag">Réponse modifiée</span>}
                    </p>
                    {a.guest.message && a.kind !== 'open' && <q>{a.guest.message}</q>}
                    <time dateTime={a.at}>{ago(a.at, now)}</time>
                  </div>
                </li>
                );
              })}
            </ol>
          )}
        </section>

        <div className="db-side">
          {/* Alertes e-mail : prévenu quand un invité change sa réponse */}
          {plan.rsvp && (
            <section className="cs-card">
              <EmailAlerts mode="client" url={`/api/espace/${token}/alerts`} email={event.clientEmail ?? ''} enabled={event.emailAlerts !== false} demo={!!event.isDemo} />
            </section>
          )}

          {/* À relancer */}
          {!draft && (notOpened > 0 || openedPending > 0) && (
            <section className="cs-card db-todo">
              <h3 className="cs-card-title">À relancer</h3>
              {notOpened > 0 && (
                <Link href={`${base}/invites?filtre=a-envoyer`}>
                  <b>{notOpened}</b>
                  <span>n’ont pas encore ouvert leur invitation</span>
                  <em>Envoyer</em>
                </Link>
              )}
              {openedPending > 0 && (
                <Link href={`${base}/invites?filtre=attente`}>
                  <b>{openedPending}</b>
                  <span>ont ouvert mais pas encore répondu</span>
                  <em>Relancer</em>
                </Link>
              )}
            </section>
          )}
        </div>
      </div>
    </>
  );
}
