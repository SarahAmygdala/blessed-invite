import Link from 'next/link';
import { store } from '@/lib/store';
import { getPlan, guestLimit } from '@/lib/plans';
import { guestStats } from '@/lib/guests';
import { EVENT_TYPE_LABELS, eventTitle, formatShortDate } from '@/lib/format';
import { paginate } from '@/lib/paginate';
import Pagination from '@/components/ui/Pagination';

export const dynamic = 'force-dynamic';

const FILTERS = [
  { id: 'avenir', label: 'À venir' },
  { id: 'brouillons', label: 'Brouillons' },
  { id: 'passes', label: 'Passés' },
  { id: 'tous', label: 'Tous' },
] as const;

const PER_PAGE = 12;

export default async function EventsPage({ searchParams }: { searchParams: Promise<{ f?: string; page?: string }> }) {
  const { f = 'avenir', page } = await searchParams;
  const now = Date.now();
  const all = (await store.listEvents()).sort((a, b) => a.content.date.localeCompare(b.content.date));
  const rows = await Promise.all(all.map(async (e) => ({ e, s: getPlan(e.plan).perGuestLinks ? guestStats(await store.listGuests(e.id)) : null })));

  const isPast = (d: string) => new Date(d).getTime() < now - 86400000;
  const filtered = rows.filter(({ e }) =>
    f === 'brouillons' ? e.status === 'draft' : f === 'passes' ? isPast(e.content.date) : f === 'tous' ? true : !isPast(e.content.date),
  );
  const paged = paginate(filtered, page, PER_PAGE);
  const count = (id: string) =>
    rows.filter(({ e }) => (id === 'brouillons' ? e.status === 'draft' : id === 'passes' ? isPast(e.content.date) : id === 'tous' ? true : !isPast(e.content.date))).length;

  return (
    <main className="adm-page">
      <div className="page-head">
        <div>
          <h1>Événements</h1>
          <p>Toutes les invitations créées, triées par date.</p>
        </div>
      </div>

      <div className="adm-filters">
        {FILTERS.map((x) => (
          <Link key={x.id} href={`/admin/evenements?f=${x.id}`} className={f === x.id ? 'is-active' : ''}>
            {x.label} <span>{count(x.id)}</span>
          </Link>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="card empty">Aucun événement ici.</div>
      ) : (
        <div className="adm-events">
          {paged.items.map(({ e, s }) => {
            const plan = getPlan(e.plan);
            const days = Math.ceil((new Date(e.content.date).getTime() - now) / 86400000);
            const answered = s ? s.yes + s.no : 0;
            return (
              <Link key={e.id} href={`/admin/events/${e.id}`} className="adm-event">
                <div className="adm-event-date">
                  <strong>{new Date(e.content.date).toLocaleDateString('fr-FR', { day: '2-digit', timeZone: 'Indian/Antananarivo' })}</strong>
                  <span>{new Date(e.content.date).toLocaleDateString('fr-FR', { month: 'short', timeZone: 'Indian/Antananarivo' })}</span>
                </div>
                <div className="adm-event-main">
                  <div className="adm-event-badges">
                    <span className={`badge badge-${plan.id}`}>{plan.name}</span>
                    <span className="badge">{EVENT_TYPE_LABELS[e.type]}</span>
                    {e.status === 'draft' ? <span className="badge badge-pending">Brouillon</span> : <span className="badge badge-yes">Publiée</span>}
                    {e.isDemo && <span className="badge">Démo</span>}
                  </div>
                  <h2>{eventTitle(e.content.hosts)}</h2>
                  <p className="meta">
                    {formatShortDate(e.content.date)} · {e.content.venue.name}, {e.content.city}
                  </p>
                </div>
                <div className="adm-event-side">
                  {days >= 0 ? <span className="adm-days">J-{days}</span> : <span className="adm-days is-past">Passé</span>}
                  {s ? (
                    <>
                      <span className="meta">
                        {s.invitations}/{guestLimit(e)} invitations · {s.seatsYes} présents
                      </span>
                      <span className="progress" title={`${answered} réponses sur ${s.invitations}`}>
                        <span style={{ width: `${s.invitations ? (answered / s.invitations) * 100 : 0}%` }} />
                      </span>
                    </>
                  ) : (
                    <span className="meta">Lien unique partagé</span>
                  )}
                </div>
              </Link>
            );
          })}
        </div>
      )}
      <Pagination {...paged} noun="événements" hrefFor={(p) => `/admin/evenements?f=${f}&page=${p}`} />
    </main>
  );
}
