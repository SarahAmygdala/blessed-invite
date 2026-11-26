import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { store } from '@/lib/store';
import { EXTRA_PACKS, formatAr, getPlan } from '@/lib/plans';
import { EVENT_TYPE_LABELS, formatLongDate } from '@/lib/format';
import { formatPayDate, paymentInfo } from '@/lib/payments';
import { checkReceiptKey } from '@/lib/tokens';
import { SITE } from '@/lib/site';
import ReceiptPrint from './ReceiptPrint';
import './receipt.css';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: `Reçu de paiement — ${SITE.name}`, robots: { index: false } };

/**
 * Reçu de paiement envoyé au client (lien signé, sans connexion).
 * Il récapitule tous les versements à ce jour : une avance donne un reçu « Avance », le solde un reçu « Payée ».
 */
export default async function ReceiptPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ k?: string }> }) {
  const { id } = await params;
  const { k = '' } = await searchParams;
  if (!checkReceiptKey(id, k)) notFound();
  const o = await store.getOrder(id);
  if (!o) notFound();
  const info = paymentInfo(o);
  if (info.paid <= 0) notFound();

  const plan = getPlan(o.plan);
  const payments = o.payments?.length ? o.payments : [{ id: 'all', amount: o.total, at: info.paidAt ?? o.createdAt.slice(0, 10), method: undefined, note: undefined }];
  const last = payments[payments.length - 1];
  const number = `${o.ref}-R${payments.length}`;
  const lines = [
    { label: `Offre ${plan.name}`, amount: plan.price },
    o.packs100 > 0 && { label: `${o.packs100} × pack +${EXTRA_PACKS[0].guests} invitations`, amount: o.packs100 * EXTRA_PACKS[0].price },
    o.packs200 > 0 && { label: `${o.packs200} × pack +${EXTRA_PACKS[1].guests} invitations`, amount: o.packs200 * EXTRA_PACKS[1].price },
  ].filter(Boolean) as { label: string; amount: number }[];

  return (
    <main className="rc-page">
      <article className={`rc is-${info.state}`}>
        <header className="rc-head">
          <div>
            <p className="rc-brand">{SITE.name}</p>
            <p className="rc-contact">
              {SITE.city}
              <br />
              {SITE.phoneDisplay} · {SITE.email}
            </p>
          </div>
          <div className="rc-title">
            <h1>Reçu de paiement</h1>
            <p>
              N° <strong>{number}</strong>
            </p>
            <p>Émis le {formatPayDate(last.at, true)}</p>
          </div>
        </header>

        <div className={`rc-stamp is-${info.state}`}>{info.state === 'paid' ? 'Payée intégralement' : 'Avance reçue'}</div>

        <section className="rc-parties">
          <div>
            <h2>Client</h2>
            <p>
              <strong>{o.clientName}</strong>
              <br />
              {o.clientPhone}
              {o.clientEmail && (
                <>
                  <br />
                  {o.clientEmail}
                </>
              )}
            </p>
          </div>
          <div>
            <h2>Commande</h2>
            <p>
              <strong>{o.ref}</strong>
              <br />
              {EVENT_TYPE_LABELS[o.eventType]} · {o.hosts.join(' & ')}
              <br />
              {formatLongDate(`${o.date}T12:00:00+03:00`)}
            </p>
          </div>
        </section>

        <table className="rc-table">
          <thead>
            <tr>
              <th>Désignation</th>
              <th>Montant</th>
            </tr>
          </thead>
          <tbody>
            {lines.map((l) => (
              <tr key={l.label}>
                <td>{l.label}</td>
                <td>{formatAr(l.amount)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <td>Total de la commande</td>
              <td>{formatAr(o.total)}</td>
            </tr>
          </tfoot>
        </table>

        <h2 className="rc-sub">Versements reçus</h2>
        <table className="rc-table rc-payments">
          <tbody>
            {payments.map((p, i) => (
              <tr key={p.id}>
                <td>
                  {formatPayDate(p.at, true)}
                  <small>
                    {payments.length > 1 ? (i === 0 ? 'Avance' : i === payments.length - 1 && info.state === 'paid' ? 'Solde' : 'Versement') : info.state === 'paid' ? 'Paiement complet' : 'Avance'}
                    {p.method && ` · ${p.method}`}
                  </small>
                </td>
                <td>{formatAr(p.amount)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <td>Total reçu</td>
              <td>{formatAr(info.paid)}</td>
            </tr>
            <tr className={info.remaining > 0 ? 'rc-left' : 'rc-zero'}>
              <td>Reste à payer</td>
              <td>{formatAr(info.remaining)}</td>
            </tr>
          </tfoot>
        </table>

        <p className="rc-thanks">
          {info.state === 'paid'
            ? `Merci ! Votre commande est entièrement réglée${info.paidAt ? ` depuis le ${formatPayDate(info.paidAt, true)}` : ''}.`
            : `Merci pour votre avance. Le solde de ${formatAr(info.remaining)} reste à régler avant la livraison de votre invitation.`}
        </p>
        <footer className="rc-foot">
          {SITE.name} · {SITE.tagline}
        </footer>
      </article>
      <ReceiptPrint />
    </main>
  );
}
