import Link from 'next/link';
import { store } from '@/lib/store';
import { getPlan, formatAr } from '@/lib/plans';
import { paymentInfo } from '@/lib/payments';
import { EVENT_TYPE_LABELS, formatDateTime, formatShortDate } from '@/lib/format';
import { PaymentBadge, StatusBadge } from '@/components/admin/OrderBadges';
import type { Order } from '@/lib/types';
import { paginate } from '@/lib/paginate';
import Pagination from '@/components/ui/Pagination';

export const dynamic = 'force-dynamic';

const FILTERS = [
  { id: 'tous', label: 'Toutes' },
  { id: 'new', label: 'Nouvelles' },
  { id: 'a-encaisser', label: 'À encaisser' },
  { id: 'avances', label: 'Avances' },
  { id: 'payees', label: 'Payées' },
  { id: 'en-cours', label: 'En cours' },
  { id: 'delivered', label: 'Livrées' },
  { id: 'cancelled', label: 'Annulées' },
] as const;

function matches(o: Order, id: string) {
  if (id === 'tous') return true;
  if (id === 'en-cours') return !['new', 'delivered', 'cancelled'].includes(o.status);
  const state = paymentInfo(o).state;
  if (id === 'payees') return state === 'paid';
  // « À encaisser » : tout ce qui n'est pas soldé (rien versé ou avance)
  if (id === 'a-encaisser') return state === 'due' || state === 'partial';
  if (id === 'avances') return state === 'partial';
  return o.status === id;
}

const PER_PAGE = 20;

export default async function OrdersPage({ searchParams }: { searchParams: Promise<{ statut?: string; q?: string; page?: string }> }) {
  const { statut = 'tous', q = '', page } = await searchParams;
  const all = await store.listOrders();
  const infos = new Map(all.map((o) => [o.id, paymentInfo(o)]));
  const info = (o: Order) => infos.get(o.id)!;
  const paid = all.filter((o) => info(o).state === 'paid');
  const due = all.filter((o) => info(o).remaining > 0);
  const partial = all.filter((o) => info(o).state === 'partial');
  // Encaissé = tout l'argent reçu, avances comprises
  const revenue = all.reduce((s, o) => s + info(o).paid, 0);
  const toCollect = due.reduce((s, o) => s + info(o).remaining, 0);

  const norm = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const needle = norm(q.trim());
  const orders = all.filter(
    (o) => matches(o, statut) && (!needle || norm([o.ref, o.clientName, o.clientPhone, o.hosts.join(' '), o.city].join(' ')).includes(needle)),
  );
  const countOf = (id: string) => all.filter((o) => matches(o, id)).length;
  const link = (s: string) => `/admin/commandes?statut=${s}${q ? `&q=${encodeURIComponent(q)}` : ''}`;
  const paged = paginate(orders, page, PER_PAGE);

  return (
    <main className="wrap" style={{ paddingBottom: '3rem' }}>
      <div className="page-head">
        <div>
          <h1>Commandes</h1>
          <p>Reçues depuis le formulaire du site (/commander)</p>
        </div>
      </div>

      <div className="stats">
        <Link href="/admin/commandes?statut=new" className="stat">
          <div className="stat-num">{all.filter((o) => o.status === 'new').length}</div>
          <div className="stat-label">Nouvelles à traiter</div>
        </Link>
        <Link href="/admin/commandes?statut=payees" className="stat stat-paid">
          <div className="stat-num" style={{ fontSize: '1.5rem' }}>
            {formatAr(revenue)}
          </div>
          <div className="stat-label">
            Encaissé · {paid.length} payée{paid.length > 1 ? 's' : ''}
            {partial.length > 0 && ` + ${partial.length} avance${partial.length > 1 ? 's' : ''}`}
          </div>
        </Link>
        <Link href="/admin/commandes?statut=a-encaisser" className="stat stat-due">
          <div className="stat-num" style={{ fontSize: '1.5rem' }}>
            {formatAr(toCollect)}
          </div>
          <div className="stat-label">
            À encaisser · {due.length} commande{due.length > 1 ? 's' : ''}
          </div>
        </Link>
      </div>

      <div className="adm-toolbar">
        <nav className="adm-filters" aria-label="Filtrer par statut">
          {FILTERS.map((f) => (
            <Link key={f.id} href={link(f.id)} className={statut === f.id ? 'is-active' : ''}>
              {f.label} <span>{countOf(f.id)}</span>
            </Link>
          ))}
        </nav>
        <form className="adm-search" role="search" action="/admin/commandes">
          {/* Une nouvelle recherche repart de la page 1 (pas de champ « page ») */}
          <input type="hidden" name="statut" value={statut} />
          <input className="input" type="search" name="q" defaultValue={q} placeholder="Réf., client, téléphone, prénoms…" aria-label="Rechercher une commande" />
          <button className="btn btn-sm">Rechercher</button>
        </form>
      </div>

      <div className="table-wrap adm-cards-mobile">
        {orders.length === 0 ? (
          <div className="empty">
            {all.length === 0 ? 'Aucune commande pour l’instant.' : 'Aucune commande ne correspond à ce filtre.'}
            {(q || statut !== 'tous') && all.length > 0 && (
              <>
                {' '}
                <Link href="/admin/commandes">Tout afficher</Link>
              </>
            )}
          </div>
        ) : (
          <table className="guests">
            <thead>
              <tr>
                <th>Réf.</th>
                <th>Reçue</th>
                <th>Client</th>
                <th>Événement</th>
                <th>Offre</th>
                <th>Total</th>
                <th>Paiement</th>
                <th>Statut</th>
              </tr>
            </thead>
            <tbody>
              {paged.items.map((o) => (
                <tr key={o.id} className={`ord-row is-${info(o).state}`}>
                  <td data-label="Réf.">
                    <Link href={`/admin/commandes/${o.id}`} className="guest-name adm-row-link">
                      {o.ref}
                    </Link>
                  </td>
                  <td data-label="Reçue" className="guest-sub">
                    {formatDateTime(o.createdAt)}
                  </td>
                  <td data-label="Client">
                    <div className="guest-name">{o.clientName}</div>
                    <div className="guest-sub">{o.clientPhone}</div>
                  </td>
                  <td data-label="Événement">
                    {EVENT_TYPE_LABELS[o.eventType]} · {o.hosts.join(' & ')}
                    <div className="guest-sub">
                      {formatShortDate(`${o.date}T12:00:00+03:00`)} · {o.city}
                    </div>
                  </td>
                  <td data-label="Offre">
                    <span className={`badge badge-${o.plan}`}>{getPlan(o.plan).name}</span>
                  </td>
                  <td data-label="Total" className="ord-total">
                    {formatAr(o.total)}
                  </td>
                  <td data-label="Paiement">
                    <PaymentBadge order={o} detail />
                  </td>
                  <td data-label="Statut">
                    <StatusBadge status={o.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      <Pagination {...paged} noun="commandes" hrefFor={(p) => `${link(statut)}&page=${p}`} />
    </main>
  );
}
