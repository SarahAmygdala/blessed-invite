'use client';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import type { EventContent } from '@/lib/types';
import { Busy, useFeedback } from '@/components/ui/feedback';
import { formatAr } from '@/lib/plans';

async function patch(eventId: string, body: object): Promise<string | null> {
  const res = await fetch(`/api/admin/events/${eventId}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }).catch(() => null);
  if (!res) return 'Pas de connexion.';
  const data = await res.json().catch(() => ({}));
  return res.ok ? null : data.error || 'Erreur';
}

/** Bandeau de publication : brouillon ↔ publiée. */
export function PublishBar({
  eventId,
  status,
  isDemo,
  order,
}: {
  eventId: string;
  status: 'draft' | 'live';
  isDemo?: boolean;
  /** Commande d'origine : elle passe « Livrée » à la publication */
  order?: { id: string; ref: string; remaining: number; cancelled: boolean };
}) {
  const router = useRouter();
  const { toast, confirm } = useFeedback();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const live = status === 'live';
  const linked = order && !order.cancelled;

  async function toggle() {
    const ok = await confirm(
      live
        ? {
            title: 'Repasser en brouillon ?',
            message: `Les invités ne pourront plus ouvrir l’invitation tant qu’elle n’est pas republiée.${linked ? ` La commande ${order.ref} repassera « En création ».` : ''}`,
            confirmLabel: 'Repasser en brouillon',
            danger: true,
          }
        : {
            title: 'Publier l’invitation ?',
            message: `Les invités pourront l’ouvrir et répondre. Vérifiez que le client a validé l’aperçu.${linked ? ` La commande ${order.ref} passera automatiquement « Livrée ».` : ''}${linked && order.remaining > 0 ? ` Attention : le client doit encore ${formatAr(order.remaining)}.` : ''}`,
            confirmLabel: 'Publier',
          },
    );
    if (!ok) return;
    setBusy(true);
    const res = await fetch(`/api/admin/events/${eventId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: live ? 'draft' : 'live' }),
    }).catch(() => null);
    const data = res ? await res.json().catch(() => ({})) : { error: 'Pas de connexion.' };
    setBusy(false);
    const err = res?.ok ? null : data.error || 'Erreur';
    setError(err ?? '');
    const orderNote = data.orderStatus === 'delivered' ? ` · commande ${order?.ref} passée « Livrée »` : data.orderStatus === 'in_progress' ? ` · commande ${order?.ref} repassée « En création »` : '';
    toast(err ?? (live ? `Invitation repassée en brouillon${orderNote}` : `Invitation publiée${orderNote}`), err ? 'error' : 'success');
    router.refresh();
  }

  return (
    <div className={`adm-publish ${live ? 'is-live' : ''}`}>
      <span className="adm-publish-dot" aria-hidden="true" />
      <div>
        <strong>{live ? 'Invitation publiée' : 'Brouillon'}</strong>
        <small>
          {live ? 'Les invités peuvent ouvrir l’invitation et répondre.' : 'Le client voit l’aperçu dans son espace ; publiez après sa validation.'}
          {isDemo && ' · Démo du catalogue : les réponses ne sont pas enregistrées.'}
        </small>
        {error && <small className="error">{error}</small>}
      </div>
      <button className={`btn ${live ? '' : 'btn-gold'}`} onClick={toggle} disabled={busy} aria-busy={busy}>
        <Busy busy={busy} busyText="Un instant…">
          {live ? 'Repasser en brouillon' : 'Publier l’invitation'}
        </Busy>
      </button>
    </div>
  );
}

/** Mode avancé : contenu brut en JSON (champs rares : contacts, etc.). */
export default function AdvancedJson({ eventId, content }: { eventId: string; content: EventContent }) {
  const router = useRouter();
  const { toast } = useFeedback();
  const [json, setJson] = useState(JSON.stringify(content, null, 2));
  const [msg, setMsg] = useState<{ type: 'error' | 'success'; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  async function saveContent() {
    let parsed: unknown;
    try {
      parsed = JSON.parse(json);
    } catch {
      toast('JSON invalide : vérifiez les virgules et les guillemets', 'error');
      return setMsg({ type: 'error', text: 'JSON invalide : vérifiez les virgules et les guillemets.' });
    }
    setBusy(true);
    const err = await patch(eventId, { content: parsed });
    setBusy(false);
    setMsg(err ? { type: 'error', text: err } : { type: 'success', text: 'Contenu enregistré.' });
    toast(err ?? 'JSON enregistré', err ? 'error' : 'success');
    if (!err) router.refresh();
  }

  return (
    <details className="card adm-advanced">
      <summary>Mode avancé (JSON)</summary>
      <p className="hint">Pour les champs absents du formulaire (contacts…). Attention : une erreur de syntaxe bloque l’enregistrement.</p>
      <textarea className="textarea" rows={16} value={json} onChange={(e) => setJson(e.target.value)} spellCheck={false} />
      <div style={{ display: 'flex', gap: '0.8rem', alignItems: 'center', marginTop: '0.6rem' }}>
        <button className="btn" onClick={saveContent} disabled={busy} aria-busy={busy}>
          <Busy busy={busy} busyText="Enregistrement…">
            Enregistrer le JSON
          </Busy>
        </button>
        {msg && <span className={msg.type}>{msg.text}</span>}
      </div>
    </details>
  );
}
