'use client';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Busy, useFeedback } from '@/components/ui/feedback';
import './email-alerts.css';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/**
 * Réglage des alertes e-mail « un invité a changé sa réponse ».
 * mode client : PATCH /api/espace/<code>/alerts { email, enabled }
 * mode admin  : PATCH /api/admin/events/<id>       { clientEmail, emailAlerts }
 */
export default function EmailAlerts({
  mode,
  url,
  email: initialEmail = '',
  enabled: initialEnabled = true,
  demo,
}: {
  mode: 'client' | 'admin';
  url: string;
  email?: string;
  enabled?: boolean;
  demo?: boolean;
}) {
  const router = useRouter();
  const { toast } = useFeedback();
  const [email, setEmail] = useState(initialEmail);
  const [enabled, setEnabled] = useState(initialEnabled);
  const [busy, setBusy] = useState(false);
  const dirty = email.trim() !== initialEmail || enabled !== initialEnabled;
  const invalid = !!email.trim() && !EMAIL_RE.test(email.trim());
  const active = enabled && !!initialEmail;

  async function save(next = { email: email.trim(), enabled }) {
    if (next.email && !EMAIL_RE.test(next.email)) return toast('Cette adresse e-mail ne semble pas valide', 'error');
    setBusy(true);
    const body = mode === 'admin' ? { clientEmail: next.email, emailAlerts: next.enabled } : { email: next.email, enabled: next.enabled };
    const res = await fetch(url, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }).catch(() => null);
    const data = res ? await res.json().catch(() => ({})) : { error: 'Pas de connexion internet : réessayez.' };
    setBusy(false);
    if (!res?.ok) return toast(data.error || 'Enregistrement impossible', 'error');
    toast(!next.email ? 'Adresse retirée : plus d’alerte e-mail' : next.enabled ? 'Alertes e-mail activées' : 'Alertes e-mail coupées');
    router.refresh();
  }

  return (
    <div className="ea">
      <div className="ea-head">
        <strong>Alertes par e-mail</strong>
        <span className={`ea-state ${active ? 'is-on' : ''}`}>{active ? 'Activées' : 'Désactivées'}</span>
      </div>
      <p className="ea-hint">
        {mode === 'client' ? 'Recevez un e-mail' : 'Le client reçoit un e-mail'} dès qu’un invité change sa réponse (ne vient plus, vient finalement, ou change de nombre de places), avec l’effet sur le plan de table.
        {mode === 'admin' && ' Cette adresse relie aussi l’événement au compte du client : la changer le déplace vers le compte de la nouvelle adresse.'}
      </p>
      <form
        className="ea-form"
        onSubmit={(e) => {
          e.preventDefault();
          save();
        }}
      >
        <input
          type="email"
          className={mode === 'admin' ? 'input' : 'cs-input'}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder={mode === 'client' ? 'votre@email.com' : 'email du client'}
          aria-label="Adresse e-mail pour les alertes"
          aria-invalid={invalid}
          disabled={demo}
          readOnly={mode === 'client'}
          title={mode === 'client' ? 'L’adresse de votre compte' : undefined}
          autoComplete="email"
        />
        <label className="ea-toggle">
          <input type="checkbox" checked={enabled} onChange={(e) => setEnabled(e.target.checked)} disabled={demo} />
          <span aria-hidden="true" />
          Envoyer les alertes
        </label>
        <button type="submit" className={mode === 'admin' ? 'btn btn-sm' : 'cs-btn cs-btn-dark cs-btn-sm'} disabled={busy || !dirty || invalid || demo} aria-busy={busy}>
          <Busy busy={busy} busyText="Enregistrement…">
            Enregistrer
          </Busy>
        </button>
      </form>
      {invalid && <small className="ea-error">Vérifiez l’adresse : il manque peut-être le @ ou le domaine.</small>}
      {demo && <small className="ea-hint">Espace de démonstration : réglage désactivé.</small>}
    </div>
  );
}
