'use client';
import { useState } from 'react';
import type { RsvpStatus } from '@/lib/types';
import { useInviteText } from './InviteLang';

interface Props {
  token: string;
  guestName: string;
  maxSeats: number;
  initialStatus: RsvpStatus;
  initialSeats: number;
  initialMessage?: string;
  deadlinePassed: boolean;
  deadlineLabel?: string;
  ticketEnabled: boolean;
  /** Table de l'invité (plan de salle), affichée sur le billet */
  table?: string;
  /** Formulaire d'exemple (aperçu) : rien n'est envoyé, la réponse est simulée */
  preview?: boolean;
  /** Appelé quand la réponse est enregistrée (le modèle peut fêter un « oui », mettre à jour un billet…) */
  onAnswered?: (status: RsvpStatus, seats: number) => void;
}

/** Billet d'entrée QR, directement dans l'invitation. Le QR est généré par le serveur (signé). */
function InlineTicket({ token, guestName, seats, table, preview }: { token: string; guestName: string; seats: number; table?: string; preview?: boolean }) {
  // ?s= : nouvelle image si le nombre de places change
  const { t } = useInviteText();
  const T = t.ticket;
  const [admitA, admitB] = T.admits(seats);
  const qr = `/api/billet/${preview ? 'APERCU' : token}/qr?s=${seats}`;
  return (
    <div className="ticket-inline">
      <p className="ticket-inline-kicker">{T.kicker}</p>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="ticket-inline-qr" src={qr} alt={T.qrAlt(guestName)} width={180} height={180} />
      <p className="ticket-inline-code">{preview ? T.example : token}</p>
      <p className="ticket-inline-name">{guestName}</p>
      <p className="ticket-inline-seats">
        {admitA} <strong>{seats}</strong> {admitB}
      </p>
      {table && (
        <p className="ticket-inline-table">
          <span>{T.table}</span>
          {table}
        </p>
      )}
      <p className="ticket-inline-note">{T.note}</p>
      {preview ? (
        <p className="ticket-inline-note">
          <em>{T.exampleNote}</em>
        </p>
      ) : (
        <a className="btn btn-outline" href={`/billet/${token}`} target="_blank" rel="noreferrer">
          {T.open}
        </a>
      )}
    </div>
  );
}

export default function RsvpForm(p: Props) {
  const { t } = useInviteText();
  const R = t.rsvp;
  const [status, setStatus] = useState<RsvpStatus>(p.initialStatus);
  const [attending, setAttending] = useState<boolean | null>(p.initialStatus === 'pending' ? null : p.initialStatus === 'yes');
  const [seats, setSeats] = useState(p.initialSeats || p.maxSeats);
  const [message, setMessage] = useState(p.initialMessage ?? '');
  const [editing, setEditing] = useState(p.initialStatus === 'pending');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (attending === null) return setError(R.chooseError);
    setSending(true);
    setError('');
    if (p.preview) {
      // Aperçu : on simule la réponse sans rien enregistrer
      await new Promise((r) => setTimeout(r, 500));
      setStatus(attending ? 'yes' : 'no');
      setEditing(false);
      setSending(false);
      p.onAnswered?.(attending ? 'yes' : 'no', seats);
      return;
    }
    try {
      const res = await fetch('/api/rsvp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token: p.token, attending, seats, message }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Erreur');
      setStatus(data.status);
      setEditing(false);
      p.onAnswered?.(data.status, seats);
    } catch (err) {
      setError(err instanceof Error && err.message !== 'Erreur' ? err.message : R.error);
    } finally {
      setSending(false);
    }
  }

  if (!editing && status !== 'pending') {
    return (
      <div className="rsvp-done">
        {status === 'yes' ? (
          <>
            <p className="rsvp-done-title">{R.doneYes}</p>
            <p>{R.seatsConfirmed(seats, p.guestName)}</p>
          </>
        ) : (
          <>
            <p className="rsvp-done-title">{R.doneNo}</p>
            <p>{R.missYou}</p>
          </>
        )}
        {!p.deadlinePassed && (
          <button className="btn btn-link" onClick={() => setEditing(true)}>
            {R.edit}
          </button>
        )}
        {/* Billet d'entrée affiché tout de suite sous la réponse « oui » */}
        {status === 'yes' && p.ticketEnabled && <InlineTicket token={p.token} guestName={p.guestName} seats={seats} table={p.table} preview={p.preview} />}
      </div>
    );
  }

  if (p.deadlinePassed) {
    return <p className="rsvp-closed">{R.closed}</p>;
  }

  return (
    <form className="rsvp-form" onSubmit={submit}>
      <p className="rsvp-for">
        {R.invitationFor} <strong>{p.guestName}</strong>
        {p.maxSeats > 1 && ` · ${R.seats(p.maxSeats)}`}
      </p>

      <div className="rsvp-choice">
        <button type="button" className={`choice ${attending === true ? 'is-active' : ''}`} onClick={() => setAttending(true)}>
          {R.yes}
        </button>
        <button type="button" className={`choice ${attending === false ? 'is-active' : ''}`} onClick={() => setAttending(false)}>
          {R.no}
        </button>
      </div>

      {attending && p.maxSeats > 1 && (
        <label className="field">
          <span>{R.howMany}</span>
          <select value={seats} onChange={(e) => setSeats(Number(e.target.value))}>
            {Array.from({ length: p.maxSeats }, (_, i) => i + 1).map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
        </label>
      )}

      <label className="field">
        <span>{R.note}</span>
        <textarea value={message} onChange={(e) => setMessage(e.target.value)} rows={3} maxLength={500} />
      </label>

      {error && <p className="form-error">{error}</p>}

      <button className="btn btn-primary" disabled={sending}>
        {sending ? R.sending : R.send}
      </button>
      {p.deadlineLabel && <p className="rsvp-deadline">{R.replyBefore} {p.deadlineLabel}</p>}
    </form>
  );
}
