import { ORDER_STATUS_LABELS, ORDER_STATUS_TONE } from '@/lib/order-labels';
import { formatAr } from '@/lib/plans';
import { formatPayDate, paymentInfo } from '@/lib/payments';
import type { Order, OrderStatus } from '@/lib/types';

/** Badge de statut de commande, une couleur par étape. */
export function StatusBadge({ status }: { status: OrderStatus }) {
  return <span className={`ost ${ORDER_STATUS_TONE[status]}`}>{ORDER_STATUS_LABELS[status]}</span>;
}

const LABELS = { paid: 'Payée', partial: 'Avance', due: 'À encaisser', none: '—' } as const;

/**
 * Badge de paiement : vert « Payée », bleu « Avance » (une partie versée), ambre « À encaisser ».
 * `detail` ajoute une ligne : date du paiement, ou montant versé / total.
 */
export function PaymentBadge({ order, detail = false }: { order: Order; detail?: boolean }) {
  const info = paymentInfo(order);
  const p = info.state;
  if (p === 'none') return <span className="pay pay-none">{LABELS.none}</span>;
  const badge = (
    <span className={`pay pay-${p}`}>
      {p === 'paid' ? (
        <svg viewBox="0 0 16 16" width="12" height="12" aria-hidden="true">
          <path d="M3.5 8.5l3 3 6-7" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      ) : p === 'partial' ? (
        <span className="pay-pie" style={{ ['--pct' as string]: `${Math.round((info.paid / order.total) * 100)}%` }} aria-hidden="true" />
      ) : (
        <i aria-hidden="true" />
      )}
      {LABELS[p]}
    </span>
  );
  if (!detail) return badge;
  return (
    <span className="pay-wrap">
      {badge}
      <small>
        {p === 'paid'
          ? info.paidAt
            ? `le ${formatPayDate(info.paidAt)}`
            : 'date non renseignée'
          : p === 'partial'
            ? `${formatAr(info.paid)} reçus · reste ${formatAr(info.remaining)}`
            : null}
      </small>
    </span>
  );
}
