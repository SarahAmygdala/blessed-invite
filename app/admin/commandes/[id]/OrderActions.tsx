'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { ORDER_STATUS_LABELS } from '@/lib/order-labels';
import { formatAr } from '@/lib/plans';
import type { OrderStatus } from '@/lib/types';
import { Busy, Spinner, useFeedback } from '@/components/ui/feedback';
import { startNavigationProgress } from '@/components/ui/navigation';

/** Les étapes d'une commande, dans l'ordre, avec ce qu'elles veulent dire pour l'équipe. */
const STEPS: { id: OrderStatus; help: string; next?: string }[] = [
  { id: 'new', help: 'reçue depuis le site, personne ne l’a encore vérifiée.', next: 'appeler ou écrire au client pour valider les détails, puis « Confirmée ».' },
  { id: 'confirmed', help: 'détails validés avec le client, en attente de son paiement (ou une avance a été versée).', next: 'enregistrer le paiement dans le panneau « Paiement » : la commande passe « Payée » toute seule.' },
  { id: 'paid', help: 'le client a payé, la création de l’invitation n’a pas commencé.', next: 'créer l’invitation : la commande passe « En création » toute seule.' },
  { id: 'in_progress', help: 'l’invitation est en cours de préparation (contenu, photos, relecture).', next: 'faire valider l’aperçu au client puis publier l’invitation : la commande passe « Livrée » toute seule.' },
  { id: 'delivered', help: 'l’invitation est publiée, les invités peuvent l’ouvrir. Commande terminée.' },
];
const CANCELLED = { id: 'cancelled' as OrderStatus, help: 'la commande n’aura pas lieu. Elle reste visible dans la liste, hors des montants à encaisser.' };

export default function OrderActions({ orderId, status, remaining = 0 }: { orderId: string; status: OrderStatus; remaining?: number }) {
  const router = useRouter();
  const { toast, confirm } = useFeedback();
  const [saving, setSaving] = useState(false);
  const [current, setCurrent] = useState(status);
  // Un versement peut changer le statut côté serveur (ex. « Payée ») : on suit
  useEffect(() => setCurrent(status), [status]);

  async function setStatus(s: OrderStatus) {
    if (s === 'cancelled' && !(await confirm({ title: 'Annuler cette commande ?', message: 'Elle restera visible dans la liste, avec le statut « Annulée ».', confirmLabel: 'Annuler la commande', cancelLabel: 'Garder', danger: true })))
      return;
    const previous = current;
    setCurrent(s);
    setSaving(true);
    const res = await fetch(`/api/admin/orders/${orderId}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status: s }) }).catch(() => null);
    setSaving(false);
    if (!res?.ok) {
      setCurrent(previous);
      return toast('Statut non modifié : réessayez', 'error');
    }
    toast(`Statut : ${ORDER_STATUS_LABELS[s]}`);
    router.refresh();
  }

  const cancelled = current === 'cancelled';
  const index = STEPS.findIndex((s) => s.id === current);
  const step: { id: OrderStatus; help: string; next?: string } = cancelled ? CANCELLED : STEPS[index];

  return (
    <div className="card adm-order-actions os">
      <div className="os-head">
        <h2>Avancement de la commande</h2>
        {saving && <Spinner label="Enregistrement du statut" />}
        {cancelled ? (
          <button type="button" className="os-link" onClick={() => setStatus('new')} disabled={saving}>
            Réactiver la commande
          </button>
        ) : (
          <button type="button" className="os-link is-danger" onClick={() => setStatus('cancelled')} disabled={saving}>
            Annuler la commande
          </button>
        )}
      </div>

      {/* Étapes : un clic place la commande à cette étape */}
      <ol className={`os-steps ${cancelled ? 'is-cancelled' : ''}`}>
        {STEPS.map((s, i) => (
          <li key={s.id} className={!cancelled && i < index ? 'is-done' : !cancelled && i === index ? 'is-current' : ''}>
            <button type="button" onClick={() => s.id !== current && setStatus(s.id)} disabled={saving} aria-current={s.id === current ? 'step' : undefined} title={s.help}>
              <span className="os-dot" aria-hidden="true">
                {!cancelled && i < index ? (
                  <svg viewBox="0 0 16 16" width="12" height="12">
                    <path d="M3.5 8.5l3 3 6-7" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                ) : (
                  i + 1
                )}
              </span>
              <span className="os-label">{ORDER_STATUS_LABELS[s.id]}</span>
            </button>
          </li>
        ))}
      </ol>

      <p className={`os-help ${cancelled ? 'is-cancelled' : ''}`}>
        <strong>{cancelled ? 'Annulée' : ORDER_STATUS_LABELS[step.id]} :</strong> {step.help}
        {!cancelled && step.next && <span className="os-next"> Étape suivante : {step.next}</span>}
        {!cancelled && current === 'delivered' && remaining > 0 && <span className="os-warn"> Il reste {formatAr(remaining)} à encaisser : voir le panneau « Paiement ».</span>}
      </p>
    </div>
  );
}

/** Carte « Invitation » : créer l'invitation depuis la commande, ou l'ouvrir si elle existe. */
export function InvitationCard({ orderId, event }: { orderId: string; event?: { id: string; slug: string; live: boolean; title: string } }) {
  const router = useRouter();
  const { toast } = useFeedback();
  const [busy, setBusy] = useState(false);

  async function createEvent() {
    setBusy(true);
    const res = await fetch(`/api/admin/orders/${orderId}/event`, { method: 'POST' }).catch(() => null);
    const data = res ? await res.json().catch(() => ({})) : { error: 'Pas de connexion.' };
    if (!res?.ok) {
      setBusy(false);
      return toast(data.error || 'Création impossible', 'error');
    }
    toast('Invitation créée : vérifiez le contenu puis publiez');
    startNavigationProgress();
    router.push(`/admin/events/${data.eventId}?onglet=contenu`);
  }

  return (
    <section className="card od-card">
      <h2 className="od-card-title">Invitation</h2>
      {event ? (
        <>
          <p className="od-inv">
            <span className={`od-inv-dot ${event.live ? 'is-live' : ''}`} aria-hidden="true" />
            <span>
              <strong>{event.live ? 'Publiée' : 'Brouillon'}</strong>
              <small>{event.live ? 'Les invités peuvent l’ouvrir.' : 'Publiez-la après validation du client : la commande passera « Livrée ».'}</small>
            </span>
          </p>
          <div className="od-btns">
            <Link className="btn btn-gold" href={`/admin/events/${event.id}`}>
              Ouvrir l’invitation
            </Link>
            <a className="btn" href={`/e/${event.slug}`} target="_blank" rel="noreferrer">
              Voir ↗
            </a>
          </div>
        </>
      ) : (
        <>
          <p className="od-muted">Pas encore créée. Le contenu de la commande (noms, date, lieu, photos, musique…) sera repris automatiquement.</p>
          <button className="btn btn-gold od-full" onClick={createEvent} disabled={busy} aria-busy={busy}>
            <Busy busy={busy} busyText="Création de l’invitation…">
              Créer l’invitation
            </Busy>
          </button>
        </>
      )}
    </section>
  );
}
