import Link from 'next/link';
import { store } from '@/lib/store';
import { PLANS, formatAr, getPlan } from '@/lib/plans';
import { guestStats } from '@/lib/guests';
import { ORDER_STATUS_LABELS } from '@/lib/order-labels';
import { EVENT_TYPE_LABELS, eventTitle } from '@/lib/format';
import { PaymentBadge } from '@/components/admin/OrderBadges';
import { datedPayments, paymentInfo } from '@/lib/payments';
import './dashboard.css';

export const dynamic = 'force-dynamic';

const DAY = 86400000;

function ago(iso: string, now: number) {
  const m = Math.max(0, Math.round((now - new Date(iso).getTime()) / 60000));
  if (m < 1) return 'à l’instant';
  if (m < 60) return `il y a ${m} min`;
  const h = Math.round(m / 60);
  if (h < 24) return `il y a ${h} h`;
  const d = Math.round(h / 24);
  return d < 30 ? `il y a ${d} j` : new Date(iso).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
}

/** Évolution en % par rapport à la période précédente (null si rien à comparer) */
const trend = (cur: number, prev: number) => (prev > 0 ? Math.round(((cur - prev) / prev) * 100) : null);

/** Tableau de bord admin : ce qu'il faut faire maintenant, puis l'activité en un coup d'œil. */
export default async function AdminDashboard() {
  const now = Date.now();
  const [orders, events] = await Promise.all([store.listOrders(), store.listEvents()]);
  const real = events.filter((e) => !e.isDemo);
  const stats = await Promise.all(
    real.map(async (e) => {
      const guests = await store.listGuests(e.id);
      return { e, guests, s: guestStats(guests) };
    }),
  );

  const daysTo = (date: string) => Math.ceil((new Date(date).getTime() - now) / DAY);
  const newOrders = orders.filter((o) => o.status === 'new');
  const pay = new Map(orders.map((o) => [o.id, paymentInfo(o)]));
  const payOf = (o: (typeof orders)[number]) => pay.get(o.id)!;
  // À encaisser : commandes confirmées (ou plus loin) dont tout n'est pas encore payé, avances comprises
  const toPay = orders.filter((o) => o.status !== 'new' && payOf(o).remaining > 0);
  const openOrders = orders.filter((o) => !['delivered', 'cancelled'].includes(o.status));
  // Une avance suffit pour commencer l'invitation
  const noEvent = orders.filter((o) => !o.eventId && ['confirmed', 'paid', 'in_progress'].includes(o.status) && ['paid', 'partial'].includes(payOf(o).state));
  const upcoming = stats.filter(({ e }) => daysTo(e.content.date) >= 0).sort((a, b) => a.e.content.date.localeCompare(b.e.content.date));
  const draftsSoon = upcoming.filter(({ e }) => e.status === 'draft' && daysTo(e.content.date) <= 30);
  const thisWeek = upcoming.filter(({ e }) => e.status === 'live' && daysTo(e.content.date) <= 7);

  // Encaissé : ce mois-ci contre le mois dernier
  const monthKey = (offset: number) => {
    const d = new Date();
    d.setDate(1);
    d.setMonth(d.getMonth() - offset);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
  };
  // Encaissé par mois selon la date réelle de chaque versement (avances comprises)
  const allPayments = orders.flatMap(datedPayments);
  const paidIn = (key: string) => allPayments.filter((p) => p.at.startsWith(key)).reduce((s, p) => s + p.amount, 0);
  const revenue = orders.reduce((s, o) => s + payOf(o).paid, 0);
  const revMonth = paidIn(monthKey(0));
  const revTrend = trend(revMonth, paidIn(monthKey(1)));
  const pipeline = orders.reduce((s, o) => s + payOf(o).remaining, 0);
  const dueOrders = orders.filter((o) => payOf(o).remaining > 0).length;
  const ordersWeek = orders.filter((o) => now - new Date(o.createdAt).getTime() < 7 * DAY).length;
  const ordersPrevWeek = orders.filter((o) => {
    const age = now - new Date(o.createdAt).getTime();
    return age >= 7 * DAY && age < 14 * DAY;
  }).length;

  const confirmed = stats.reduce((s, { s: st }) => s + st.seatsYes, 0);
  const invitations = stats.reduce((s, { s: st }) => s + st.invitations, 0);
  const answered = stats.reduce((s, { s: st }) => s + st.yes + st.no, 0);
  const answerRate = invitations ? Math.round((answered / invitations) * 100) : 0;

  const months = Array.from({ length: 6 }, (_, i) => {
    const key = monthKey(5 - i);
    const [y, m] = key.split('-').map(Number);
    return { key, label: new Date(y, m - 1, 1).toLocaleDateString('fr-FR', { month: 'short' }), total: paidIn(key) };
  });
  const maxMonth = Math.max(1, ...months.map((m) => m.total));
  const byPlan = Object.values(PLANS).map((p) => ({ p, n: orders.filter((o) => o.plan === p.id && o.status !== 'cancelled').length }));
  const totalPlans = byPlan.reduce((s, x) => s + x.n, 0);

  // Ce qu'il faut faire, du plus urgent au moins urgent
  const todo = [
    newOrders.length && {
      tone: 'is-urgent',
      n: newOrders.length,
      title: `Nouvelle${newOrders.length > 1 ? 's' : ''} commande${newOrders.length > 1 ? 's' : ''} à confirmer`,
      detail: newOrders
        .slice(0, 2)
        .map((o) => o.hosts.join(' & '))
        .join(', '),
      href: newOrders.length === 1 ? `/admin/commandes/${newOrders[0].id}` : '/admin/commandes?statut=new',
      cta: 'Confirmer',
    },
    noEvent.length && {
      tone: 'is-urgent',
      n: noEvent.length,
      title: `Commande${noEvent.length > 1 ? 's' : ''} payée${noEvent.length > 1 ? 's' : ''} (ou avance reçue) sans invitation`,
      detail: noEvent
        .slice(0, 2)
        .map((o) => `${o.hosts.join(' & ')} · ${o.ref}`)
        .join(', '),
      href: `/admin/commandes/${noEvent[0].id}`,
      cta: 'Créer l’invitation',
    },
    toPay.length && {
      tone: 'is-warn',
      n: toPay.length,
      title: `À encaisser · ${formatAr(toPay.reduce((s, o) => s + payOf(o).remaining, 0))}`,
      detail: toPay
        .slice(0, 2)
        .map((o) => `${o.hosts.join(' & ')}${payOf(o).state === 'partial' ? ` (avance ${formatAr(payOf(o).paid)}, reste ${formatAr(payOf(o).remaining)})` : ''}`)
        .join(', '),
      href: '/admin/commandes?statut=a-encaisser',
      cta: 'Relancer',
    },
    draftsSoon.length && {
      tone: 'is-warn',
      n: draftsSoon.length,
      title: `Brouillon${draftsSoon.length > 1 ? 's' : ''} à publier (événement dans moins de 30 j)`,
      detail: draftsSoon
        .slice(0, 2)
        .map(({ e }) => `${eventTitle(e.content.hosts)} · J-${daysTo(e.content.date)}`)
        .join(', '),
      href: `/admin/events/${draftsSoon[0].e.id}`,
      cta: 'Relire',
    },
    thisWeek.length && {
      tone: 'is-info',
      n: thisWeek.length,
      title: `Événement${thisWeek.length > 1 ? 's' : ''} cette semaine`,
      detail: thisWeek
        .slice(0, 2)
        .map(({ e, s }) => `${eventTitle(e.content.hosts)} · J-${daysTo(e.content.date)} · ${s.seatsYes} présents`)
        .join(', '),
      href: `/admin/events/${thisWeek[0].e.id}`,
      cta: 'Voir',
    },
  ].filter(Boolean) as { tone: string; n: number; title: string; detail: string; href: string; cta: string }[];

  // Activité récente : réponses et ouvertures des invités, toutes invitations confondues
  const activity = stats
    .flatMap(({ e, guests }) =>
      guests.flatMap((g) => {
        const items: { at: string; kind: 'yes' | 'no' | 'open'; text: string; event: string; id: string; msg?: string }[] = [];
        const ev = eventTitle(e.content.hosts);
        if (g.respondedAt && g.status !== 'pending')
          items.push({
            at: g.respondedAt,
            kind: g.status,
            text: g.status === 'yes' ? `${g.name} a confirmé (${g.seatsConfirmed} pers.)` : `${g.name} ne viendra pas`,
            event: ev,
            id: e.id,
            msg: g.message,
          });
        else if (g.openedAt) items.push({ at: g.openedAt, kind: 'open', text: `${g.name} a ouvert son invitation`, event: ev, id: e.id });
        return items;
      }),
    )
    .sort((a, b) => b.at.localeCompare(a.at))
    .slice(0, 7);

  const hour = new Date().getHours();
  const hello = hour < 5 || hour >= 18 ? 'Bonsoir' : 'Bonjour';

  return (
    <main className="adm-page">
      <div className="page-head">
        <div>
          <h1>{hello}</h1>
          <p>
            {new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
            {todo.length > 0 ? ` · ${todo.length} point${todo.length > 1 ? 's' : ''} à traiter` : ' · tout est à jour'}
          </p>
        </div>
        <div className="ad-head-actions">
          <Link className="btn ad-hide-mobile" href="/admin/evenements">
            Événements
          </Link>
          <Link className="btn btn-gold" href="/admin/commandes">
            Commandes
          </Link>
        </div>
      </div>

      {/* À faire maintenant */}
      <section className="ad-todo" aria-label="À faire">
        {todo.length === 0 ? (
          <div className="ad-todo-done">
            <span aria-hidden="true">✓</span>
            <div>
              <strong>Rien d’urgent</strong>
              <small>Aucune commande à confirmer, aucun brouillon proche de sa date.</small>
            </div>
          </div>
        ) : (
          todo.map((t) => (
            <Link key={t.title} href={t.href} className={`ad-todo-item ${t.tone}`}>
              <b>{t.n}</b>
              <span className="ad-todo-text">
                <strong>{t.title}</strong>
                <small>
                  {t.detail}
                  {t.n > 2 ? '…' : ''}
                </small>
              </span>
              <span className="ad-todo-cta">{t.cta} →</span>
            </Link>
          ))
        )}
      </section>

      <section className="adm-kpis">
        <Link href="/admin/commandes?statut=new" className={`adm-kpi ${newOrders.length ? 'is-alert' : ''}`}>
          <span className="adm-kpi-label">Nouvelles commandes</span>
          <strong>{newOrders.length}</strong>
          <small>
            {ordersWeek} cette semaine
            <Trend value={trend(ordersWeek, ordersPrevWeek)} />
          </small>
        </Link>
        <div className="adm-kpi">
          <span className="adm-kpi-label">Encaissé ce mois</span>
          <strong>{formatAr(revMonth)}</strong>
          <small>
            {formatAr(revenue)} au total
            <Trend value={revTrend} />
          </small>
        </div>
        <Link href="/admin/commandes?statut=a-encaisser" className="adm-kpi">
          <span className="adm-kpi-label">Reste à encaisser</span>
          <strong>{formatAr(pipeline)}</strong>
          <small>
            {dueOrders} commande{dueOrders > 1 ? 's' : ''} non soldée{dueOrders > 1 ? 's' : ''} · {openOrders.length} en cours
          </small>
        </Link>
        <Link href="/admin/evenements" className="adm-kpi">
          <span className="adm-kpi-label">Invités confirmés</span>
          <strong>{confirmed}</strong>
          <small>
            {answerRate} % de réponses · {upcoming.length} événement{upcoming.length > 1 ? 's' : ''} à venir
          </small>
        </Link>
      </section>

      <div className="adm-grid ad-grid">
        <section className="card adm-panel">
          <div className="adm-panel-head">
            <h2>Prochains événements</h2>
            <Link href="/admin/evenements">Tout voir</Link>
          </div>
          {upcoming.length === 0 ? (
            <p className="empty">Aucun événement client à venir.</p>
          ) : (
            <ul className="adm-list">
              {upcoming.slice(0, 5).map(({ e, s }) => {
                const days = daysTo(e.content.date);
                const rsvp = getPlan(e.plan).perGuestLinks;
                const pct = s.invitations ? Math.round(((s.yes + s.no) / s.invitations) * 100) : 0;
                return (
                  <li key={e.id}>
                    <Link href={`/admin/events/${e.id}`}>
                      <span className={`adm-days ${days <= 7 ? 'is-soon' : ''}`}>{days === 0 ? 'Auj.' : `J-${days}`}</span>
                      <span className="adm-list-main">
                        <strong>
                          {eventTitle(e.content.hosts)}
                          {e.status === 'draft' && <em className="ad-draft"> · brouillon</em>}
                        </strong>
                        <small>
                          {rsvp ? `${s.yes + s.no}/${s.invitations} réponses · ${s.seatsYes} présents` : `${getPlan(e.plan).name} · lien unique`}
                        </small>
                        {rsvp && s.invitations > 0 && (
                          <span className="ad-progress" aria-label={`${pct} % de réponses`}>
                            <i style={{ width: `${pct}%` }} />
                          </span>
                        )}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <section className="card adm-panel">
          <div className="adm-panel-head">
            <h2>Commandes récentes</h2>
            <Link href="/admin/commandes">Tout voir</Link>
          </div>
          {orders.length === 0 ? (
            <p className="empty">Aucune commande pour l’instant.</p>
          ) : (
            <ul className="adm-list">
              {orders.slice(0, 5).map((o) => (
                <li key={o.id}>
                  <Link href={`/admin/commandes/${o.id}`}>
                    <span className="adm-list-main">
                      <strong>
                        {o.hosts.join(' & ')} <em>· {EVENT_TYPE_LABELS[o.eventType]}</em>
                      </strong>
                      <small>
                        {o.ref} · {ORDER_STATUS_LABELS[o.status]} · {getPlan(o.plan).name}
                      </small>
                    </span>
                    <span className="adm-list-side">
                      <b>{formatAr(o.total)}</b>
                      <PaymentBadge order={o} />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="card adm-panel">
          <div className="adm-panel-head">
            <h2>Activité des invités</h2>
          </div>
          {activity.length === 0 ? (
            <p className="empty">Les réponses des invités apparaîtront ici.</p>
          ) : (
            <ul className="ad-feed">
              {activity.map((a, i) => (
                <li key={i}>
                  <span className={`ad-feed-dot is-${a.kind}`} aria-hidden="true">
                    {a.kind === 'yes' ? '✓' : a.kind === 'no' ? '✕' : '◉'}
                  </span>
                  <div>
                    <p>{a.text}</p>
                    {a.msg && <q>{a.msg}</q>}
                    <small>
                      <Link href={`/admin/events/${a.id}?onglet=invites`}>{a.event}</Link> · {ago(a.at, now)}
                    </small>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="card adm-panel">
          <div className="adm-panel-head">
            <h2>Encaissé par mois</h2>
            <span className="ad-muted">6 derniers mois</span>
          </div>
          <div className="adm-bars" role="img" aria-label="Montants encaissés sur les 6 derniers mois">
            {months.map((m, i) => (
              <div key={m.key} className={`adm-bar ${i === months.length - 1 ? 'is-current' : ''}`}>
                <span className="adm-bar-val">{m.total ? `${Math.round(m.total / 1000)}k` : ''}</span>
                <span className="adm-bar-fill" style={{ height: `${(m.total / maxMonth) * 100}%` }} />
                <span className="adm-bar-label">{m.label}</span>
              </div>
            ))}
          </div>
          <div className="ad-plans">
            <div className="ad-plans-bar" role="img" aria-label="Répartition des offres commandées">
              {byPlan.map(({ p, n }) => (n ? <i key={p.id} className={`is-${p.id}`} style={{ flexGrow: n }} title={`${p.name} : ${n}`} /> : null))}
              {totalPlans === 0 && <i className="is-empty" style={{ flexGrow: 1 }} />}
            </div>
            <ul>
              {byPlan.map(({ p, n }) => (
                <li key={p.id}>
                  <span className={`ad-swatch is-${p.id}`} aria-hidden="true" /> {p.name} <b>{n}</b>
                  {totalPlans > 0 && <small>{Math.round((n / totalPlans) * 100)} %</small>}
                </li>
              ))}
            </ul>
          </div>
        </section>
      </div>
    </main>
  );
}

function Trend({ value }: { value: number | null }) {
  if (value === null || value === 0) return null;
  return (
    <span className={`ad-trend ${value > 0 ? 'is-up' : 'is-down'}`}>
      {value > 0 ? '▲' : '▼'} {Math.abs(value)} %
    </span>
  );
}
