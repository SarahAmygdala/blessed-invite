import type { Order } from '@/lib/types';
import { isPaid } from '@/lib/order-labels';

/** Moyens de paiement proposés lors de la saisie d'un versement */
export const PAYMENT_METHODS = ['MVola', 'Orange Money', 'Airtel Money', 'Espèces', 'Virement'] as const;

/**
 * État du paiement :
 *  - paid    : tout est payé
 *  - partial : une avance a été versée, il reste un solde
 *  - due     : rien n'a encore été versé
 *  - none    : commande annulée
 */
export type PayState = 'paid' | 'partial' | 'due' | 'none';

export interface PaymentInfo {
  state: PayState;
  /** Montant déjà reçu */
  paid: number;
  /** Reste à payer (0 si tout est payé ou si annulée) */
  remaining: number;
  /** Date du paiement complet (AAAA-MM-JJ), si connue */
  paidAt?: string;
  /** Commande marquée « payée » par son statut, sans versement enregistré (anciennes commandes) */
  legacy: boolean;
}

export const sumPayments = (o: Pick<Order, 'payments'>) => (o.payments ?? []).reduce((s, p) => s + p.amount, 0);

export function paymentInfo(o: Order): PaymentInfo {
  const hasPayments = (o.payments?.length ?? 0) > 0;
  // Sans versement enregistré, on se fie au statut (Payée / En création / Livrée = payée en totalité)
  const legacy = !hasPayments && isPaid(o.status);
  const paid = hasPayments ? sumPayments(o) : legacy ? o.total : 0;
  const full = paid >= o.total && o.total > 0;
  const state: PayState = o.status === 'cancelled' ? 'none' : full ? 'paid' : paid > 0 ? 'partial' : 'due';
  return {
    state,
    paid,
    remaining: state === 'none' ? 0 : Math.max(0, o.total - paid),
    paidAt: full ? (o.paidAt ?? (hasPayments ? o.payments![o.payments!.length - 1].at : undefined)) : undefined,
    legacy,
  };
}

/** Versements datés, pour les totaux par mois. Anciennes commandes payées : un versement unique à la date connue. */
export function datedPayments(o: Order): { amount: number; at: string }[] {
  if (o.payments?.length) return o.payments.map((p) => ({ amount: p.amount, at: p.at }));
  if (isPaid(o.status)) return [{ amount: o.total, at: o.paidAt ?? o.createdAt.slice(0, 10) }];
  return [];
}

/** « 25 nov. 2026 » à partir de AAAA-MM-JJ */
export function formatPayDate(day: string, long = false) {
  const d = new Date(`${day.slice(0, 10)}T12:00:00`);
  return d.toLocaleDateString('fr-FR', long ? { day: 'numeric', month: 'long', year: 'numeric' } : { day: 'numeric', month: 'short', year: 'numeric' });
}

/** Date du jour en AAAA-MM-JJ (heure de Madagascar) */
export function todayMG() {
  return new Date(Date.now() + 3 * 3600000).toISOString().slice(0, 10);
}
