'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Busy, useFeedback } from '@/components/ui/feedback';
import type { RsvpStatus } from '@/lib/types';
import './changes-alert.css';

export interface ChangeItem {
  id: string;
  name: string;
  /** « ne viendra finalement pas », « passe de 3 à 2 personnes »… */
  summary: string;
  /** Conséquence sur le plan de table, s'il y en a une */
  impact: string | null;
  /** « il y a 2 h » */
  when: string;
  tone: 'no' | 'yes' | 'seats';
  before: { label: string; status: RsvpStatus };
  after: { label: string; status: RsvpStatus };
  message?: string;
}

const BellIcon = ({ size = 18 }: { size?: number }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M6 9a6 6 0 1 1 12 0c0 5 2 6.5 2 6.5H4S6 14 6 9z" />
    <path d="M10 19a2 2 0 0 0 4 0" />
  </svg>
);

/**
 * Notification flottante « Réponse modifiée », dans le coin de l'écran (ne décale pas la page).
 * Réductible en cloche ronde avec compteur ; elle reste là tant que le client n'a pas cliqué « C'est noté ».
 */
export default function ChangesAlert({ token, items, tablesHref, demo }: { token: string; items: ChangeItem[]; tablesHref?: string; demo?: boolean }) {
  const router = useRouter();
  const { toast } = useFeedback();
  const [busy, setBusy] = useState(false);
  // Réduite ou non : mémorisé le temps de la visite, pour les mêmes changements
  const key = `bi-na-${items.map((i) => i.id).join('.')}`;
  const [min, setMin] = useState(false);
  useEffect(() => setMin(sessionStorage.getItem(key) === '1'), [key]);
  const toggle = (v: boolean) => {
    setMin(v);
    sessionStorage.setItem(key, v ? '1' : '0');
  };

  if (!items.length) return null;
  const needsTables = !!tablesHref && items.some((i) => i.impact);
  const urgent = items.some((i) => i.tone === 'no');

  async function seen() {
    setBusy(true);
    const res = await fetch(`/api/espace/${token}/guests/seen`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ids: items.map((i) => i.id) }) }).catch(() => null);
    setBusy(false);
    if (!res?.ok) return toast('Réessayez dans un instant', 'error');
    toast(demo ? 'Démo : rien n’est enregistré' : 'C’est noté');
    router.refresh();
  }

  if (min) {
    return (
      <button type="button" className={`nf-bubble ${urgent ? 'is-urgent' : ''}`} onClick={() => toggle(false)} aria-label={`${items.length} réponse(s) modifiée(s) : afficher`}>
        <BellIcon size={22} />
        <b>{items.length}</b>
      </button>
    );
  }

  return (
    <aside className={`nf ${urgent ? 'is-urgent' : ''}`} role="alert" aria-live="assertive">
      <header className="nf-head">
        <span className="nf-bell">
          <BellIcon />
        </span>
        <div className="nf-title">
          <strong>{items.length > 1 ? `${items.length} réponses modifiées` : 'Réponse modifiée'}</strong>
          <small>{items[0].when}</small>
        </div>
        <button type="button" className="nf-min" onClick={() => toggle(true)} aria-label="Réduire la notification" title="Réduire">
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            <path d="M6 12h12" />
          </svg>
        </button>
      </header>

      <ul className="nf-list">
        {items.map((i) => (
          <li key={i.id} className={`is-${i.tone}`} title={i.message ? `« ${i.message} »` : undefined}>
            <p>
              <strong>{i.name}</strong> {i.summary}
            </p>
            <div className="nf-change" aria-label={`Avant : ${i.before.label}. Maintenant : ${i.after.label}.`}>
              <span className={`nf-chip is-${i.before.status} is-old`}>{i.before.label}</span>
              <span className="nf-arrow" aria-hidden="true">
                →
              </span>
              <span className={`nf-chip is-${i.after.status}`}>{i.after.label}</span>
            </div>
            {i.impact && <p className="nf-impact">{i.impact}</p>}
          </li>
        ))}
      </ul>

      <div className="nf-actions">
        {needsTables && (
          <Link className="nf-btn nf-btn-main" href={tablesHref!}>
            Plan de table
          </Link>
        )}
        <button type="button" className={`nf-btn ${needsTables ? '' : 'nf-btn-main'}`} onClick={seen} disabled={busy} aria-busy={busy}>
          <Busy busy={busy} busyText="…">
            C’est noté
          </Busy>
        </button>
      </div>
    </aside>
  );
}
