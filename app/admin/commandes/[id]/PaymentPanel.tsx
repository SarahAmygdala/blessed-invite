'use client';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import type { Payment } from '@/lib/types';
import { formatAr } from '@/lib/plans';
import { PAYMENT_METHODS, formatPayDate, todayMG, type PaymentInfo } from '@/lib/payments';
import { Busy, Modal, useFeedback } from '@/components/ui/feedback';

interface Props {
  orderId: string;
  total: number;
  payments: Payment[];
  info: PaymentInfo;
  cancelled: boolean;
  /** Lien du reçu (/recu/<id>?k=…), pour l'envoyer au client */
  receiptPath: string;
  orderRef: string;
  clientName: string;
  /** Numéro WhatsApp du client, format international sans + */
  clientWhatsapp: string;
}

/**
 * Suivi du paiement d'une commande : total, reçu, reste, historique des versements.
 * Une avance se saisit comme un versement partiel ; le solde viendra compléter.
 */
export default function PaymentPanel({ orderId, total, payments, info, cancelled, receiptPath, orderRef, clientName, clientWhatsapp }: Props) {
  const router = useRouter();
  const { toast, confirm } = useFeedback();
  const [modal, setModal] = useState<{ amount: number } | null>(null);
  // Après un versement, le bloc « Reçu » est mis en avant pour penser à l'envoyer
  const [fresh, setFresh] = useState(false);
  const [origin, setOrigin] = useState('');
  useEffect(() => setOrigin(window.location.origin), []);
  const pct = Math.min(100, Math.round((info.paid / Math.max(1, total)) * 100));
  const receiptUrl = `${origin}${receiptPath}`;
  const receiptText =
    info.state === 'paid'
      ? `Bonjour ${clientName}, merci pour votre paiement. Votre commande ${orderRef} est entièrement réglée. Voici votre reçu :\n${receiptUrl}`
      : `Bonjour ${clientName}, nous avons bien reçu votre avance de ${formatAr(info.paid)} pour la commande ${orderRef}, merci ! Il reste ${formatAr(info.remaining)} à régler. Voici votre reçu :\n${receiptUrl}`;

  async function copyReceipt() {
    try {
      await navigator.clipboard.writeText(receiptUrl);
      toast('Lien du reçu copié');
    } catch {
      toast('Copie impossible sur cet appareil', 'error');
    }
  }

  async function remove(p: Payment) {
    const yes = await confirm({
      title: `Supprimer le versement de ${formatAr(p.amount)} ?`,
      message: `Versement du ${formatPayDate(p.at, true)}${p.method ? ` (${p.method})` : ''}. À utiliser seulement en cas d’erreur de saisie.`,
      confirmLabel: 'Supprimer',
      danger: true,
    });
    if (!yes) return;
    const res = await fetch(`/api/admin/orders/${orderId}/payments?pid=${encodeURIComponent(p.id)}`, { method: 'DELETE' }).catch(() => null);
    if (!res?.ok) return toast('Suppression impossible : réessayez', 'error');
    toast('Versement supprimé');
    router.refresh();
  }

  return (
    <section className={`card pp is-${info.state}`} aria-labelledby="pp-title">
      <header className="pp-head">
        <h2 id="pp-title">Paiement</h2>
        {info.state === 'paid' && (
          <p className="pp-date">
            {info.paidAt ? (
              <>
                Payée le <strong>{formatPayDate(info.paidAt, true)}</strong>
              </>
            ) : (
              'Payée · date non renseignée'
            )}
          </p>
        )}
      </header>

      <div className="pp-figures">
        <div>
          <span>Total</span>
          <strong>{formatAr(total)}</strong>
        </div>
        <div className="pp-in">
          <span>Reçu</span>
          <strong>{formatAr(info.paid)}</strong>
        </div>
        <div className={info.remaining > 0 ? 'pp-left' : ''}>
          <span>Reste à payer</span>
          <strong>{formatAr(info.remaining)}</strong>
        </div>
      </div>
      <div className="pp-bar" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Part déjà payée">
        <i style={{ width: `${pct}%` }} />
      </div>
      <p className="pp-pct">
        {info.state === 'partial' ? `Avance de ${pct} % reçue` : info.state === 'paid' ? 'Payée en totalité' : cancelled ? 'Commande annulée' : 'Aucun versement pour l’instant'}
      </p>

      {payments.length > 0 ? (
        <ol className="pp-list">
          {payments.map((p, i) => (
            <li key={p.id}>
              <span className="pp-dot" aria-hidden="true" />
              <div className="pp-item">
                <strong>{formatAr(p.amount)}</strong>
                <small>
                  {formatPayDate(p.at, true)}
                  {p.method && ` · ${p.method}`}
                  {i === 0 && payments.length > 1 ? ' · avance' : ''}
                </small>
                {p.note && <q>{p.note}</q>}
              </div>
              <button type="button" className="pp-del" onClick={() => remove(p)} aria-label={`Supprimer le versement de ${formatAr(p.amount)}`}>
                Supprimer
              </button>
            </li>
          ))}
        </ol>
      ) : (
        info.legacy && <p className="hint">Marquée payée depuis le statut, sans détail du versement.</p>
      )}

      {info.paid > 0 && (
        <div className={`pp-receipt ${fresh ? 'is-fresh' : ''}`}>
          <div className="pp-receipt-text">
            <strong>Reçu de paiement</strong>
            <small>{fresh ? 'Nouveau versement : pensez à envoyer le reçu au client.' : info.state === 'paid' ? 'Reçu « Payée intégralement »' : 'Reçu d’avance, avec le reste à payer'}</small>
          </div>
          <div className="pp-receipt-btns">
            <a className="btn btn-sm pp-wa" href={`https://wa.me/${clientWhatsapp}?text=${encodeURIComponent(receiptText)}`} target="_blank" rel="noreferrer" onClick={() => setFresh(false)}>
              Envoyer sur WhatsApp
            </a>
            <button type="button" className="btn btn-sm" onClick={copyReceipt}>
              Copier le lien
            </button>
            <a className="btn btn-sm" href={receiptPath} target="_blank" rel="noreferrer">
              Voir le reçu
            </a>
          </div>
        </div>
      )}

      {!cancelled && info.remaining > 0 && (
        <div className="pp-actions">
          <button type="button" className="btn" onClick={() => setModal({ amount: 0 })}>
            + Enregistrer une avance
          </button>
          <button type="button" className="btn btn-gold" onClick={() => setModal({ amount: info.remaining })}>
            {info.paid > 0 ? `Solder · ${formatAr(info.remaining)}` : `Payée en totalité · ${formatAr(info.remaining)}`}
          </button>
        </div>
      )}
      {!cancelled && info.legacy && (
        <div className="pp-actions">
          <button type="button" className="btn btn-sm" onClick={() => setModal({ amount: total })}>
            Préciser la date et le moyen de paiement
          </button>
        </div>
      )}

      {modal && (
        <PaymentModal
          orderId={orderId}
          initial={modal.amount}
          remaining={info.legacy ? total : info.remaining}
          total={total}
          onClose={() => setModal(null)}
          onDone={(full) => {
            setModal(null);
            setFresh(true);
            toast(full ? 'Commande payée en totalité · reçu prêt à envoyer' : 'Avance enregistrée · reçu prêt à envoyer');
            router.refresh();
          }}
        />
      )}
    </section>
  );
}

function PaymentModal({
  orderId,
  initial,
  remaining,
  total,
  onClose,
  onDone,
}: {
  orderId: string;
  initial: number;
  remaining: number;
  total: number;
  onClose: () => void;
  onDone: (full: boolean) => void;
}) {
  const [amount, setAmount] = useState(initial ? String(initial) : '');
  const [at, setAt] = useState(todayMG());
  const [method, setMethod] = useState<string>(PAYMENT_METHODS[0]);
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const amountRef = useRef<HTMLInputElement>(null);
  const n = Math.round(Number(amount.replace(/\s/g, '')) || 0);
  const half = Math.round(total / 2 / 1000) * 1000;
  const quick = [
    // Raccourci « avance de 50 % » seulement pour un premier versement
    remaining === total && half > 0 && half < remaining && { label: `Avance 50 % · ${formatAr(half)}`, value: half },
    { label: `Tout le reste · ${formatAr(remaining)}`, value: remaining },
  ].filter(Boolean) as { label: string; value: number }[];

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (n <= 0) return setError('Indiquez le montant reçu.'), amountRef.current?.focus();
    if (n > remaining) return setError(`Le montant dépasse le reste à payer (${formatAr(remaining)}).`), amountRef.current?.focus();
    setBusy(true);
    setError('');
    const res = await fetch(`/api/admin/orders/${orderId}/payments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ amount: n, at, method, note }),
    }).catch(() => null);
    const data = res ? await res.json().catch(() => ({})) : { error: 'Pas de connexion internet : réessayez.' };
    setBusy(false);
    if (!res?.ok) return setError(data.error || 'Enregistrement impossible.');
    onDone(!!data.full);
  }

  return (
    <Modal
      open
      onClose={onClose}
      title="Enregistrer un versement"
      size="sm"
      footer={
        <>
          <button type="button" className="ui-btn ui-btn-ghost" onClick={onClose}>
            Annuler
          </button>
          <button type="submit" form="pp-form" className="ui-btn ui-btn-primary" disabled={busy} aria-busy={busy}>
            <Busy busy={busy} busyText="Enregistrement…">
              {n > 0 && n >= remaining ? 'Enregistrer le paiement complet' : n > 0 ? `Enregistrer l’avance` : 'Enregistrer'}
            </Busy>
          </button>
        </>
      }
    >
      <form id="pp-form" className="pp-form" onSubmit={submit}>
        <label className="pp-field">
          <span>Montant reçu (Ar)</span>
          <input
            ref={amountRef}
            className="input"
            inputMode="numeric"
            value={amount}
            onChange={(e) => setAmount(e.target.value.replace(/[^\d\s]/g, ''))}
            placeholder={`Reste ${formatAr(remaining)}`}
            autoFocus
            aria-invalid={!!error}
          />
        </label>
        <div className="pp-quick">
          {quick.map((q) => (
            <button key={q.label} type="button" className={n === q.value ? 'is-active' : ''} onClick={() => setAmount(String(q.value))}>
              {q.label}
            </button>
          ))}
        </div>
        {n > 0 && n < remaining && <p className="pp-note">Avance : il restera {formatAr(remaining - n)} à encaisser.</p>}
        <div className="pp-row">
          <label className="pp-field">
            <span>Date du paiement</span>
            <input className="input" type="date" value={at} max={todayMG()} onChange={(e) => setAt(e.target.value)} required />
          </label>
          <label className="pp-field">
            <span>Moyen</span>
            <select className="select" value={method} onChange={(e) => setMethod(e.target.value)}>
              {PAYMENT_METHODS.map((m) => (
                <option key={m}>{m}</option>
              ))}
            </select>
          </label>
        </div>
        <label className="pp-field">
          <span>Note (facultatif)</span>
          <input className="input" value={note} onChange={(e) => setNote(e.target.value)} maxLength={200} placeholder="Ex. réf. MVola 0123456789" />
        </label>
        {error && (
          <p className="pp-error" role="alert">
            {error}
          </p>
        )}
      </form>
    </Modal>
  );
}
