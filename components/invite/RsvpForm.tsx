'use client';
import { useState } from 'react';
import type { RsvpStatus } from '@/lib/types';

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
  /** Formulaire d'exemple (aperçu) : rien n'est envoyé, la réponse est simulée */
  preview?: boolean;
}

/** Billet d'entrée QR, directement dans l'invitation. Le QR est généré par le serveur (signé). */
function InlineTicket({ token, guestName, seats, preview }: { token: string; guestName: string; seats: number; preview?: boolean }) {
  // ?s= : nouvelle image si le nombre de places change
  const qr = `/api/billet/${preview ? 'APERCU' : token}/qr?s=${seats}`;
  return (
    <div className="ticket-inline">
      <p className="ticket-inline-kicker">Votre billet d’entrée</p>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="ticket-inline-qr" src={qr} alt={`QR code d’entrée pour ${guestName}`} width={180} height={180} />
      <p className="ticket-inline-code">{preview ? 'EXEMPLE' : token}</p>
      <p className="ticket-inline-name">{guestName}</p>
      <p className="ticket-inline-seats">
        Admet <strong>{seats}</strong> {seats > 1 ? 'personnes' : 'personne'}
      </p>
      <p className="ticket-inline-note">Présentez ce QR code à l’entrée. Faites une capture d’écran pour l’avoir même sans internet.</p>
      {preview ? (
        <p className="ticket-inline-note">
          <em>Billet d’exemple : chaque invité reçoit le sien après avoir répondu « oui ».</em>
        </p>
      ) : (
        <a className="btn btn-outline" href={`/billet/${token}`} target="_blank" rel="noreferrer">
          Ouvrir / imprimer le billet
        </a>
      )}
    </div>
  );
}

export default function RsvpForm(p: Props) {
  const [status, setStatus] = useState<RsvpStatus>(p.initialStatus);
  const [attending, setAttending] = useState<boolean | null>(p.initialStatus === 'pending' ? null : p.initialStatus === 'yes');
  const [seats, setSeats] = useState(p.initialSeats || p.maxSeats);
  const [message, setMessage] = useState(p.initialMessage ?? '');
  const [editing, setEditing] = useState(p.initialStatus === 'pending');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (attending === null) return setError('Merci d’indiquer si vous serez présent(e).');
    setSending(true);
    setError('');
    if (p.preview) {
      // Aperçu : on simule la réponse sans rien enregistrer
      await new Promise((r) => setTimeout(r, 500));
      setStatus(attending ? 'yes' : 'no');
      setEditing(false);
      setSending(false);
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
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Une erreur est survenue, réessayez.');
    } finally {
      setSending(false);
    }
  }

  if (!editing && status !== 'pending') {
    return (
      <div className="rsvp-done">
        {status === 'yes' ? (
          <>
            <p className="rsvp-done-title">Merci, c’est noté !</p>
            <p>
              {seats > 1 ? `${seats} places confirmées` : '1 place confirmée'} pour {p.guestName}.
            </p>
          </>
        ) : (
          <>
            <p className="rsvp-done-title">Merci de nous avoir prévenus</p>
            <p>Vous nous manquerez. Nous penserons à vous ce jour-là.</p>
          </>
        )}
        {!p.deadlinePassed && (
          <button className="btn btn-link" onClick={() => setEditing(true)}>
            Modifier ma réponse
          </button>
        )}
        {/* Billet d'entrée affiché tout de suite sous la réponse « oui » */}
        {status === 'yes' && p.ticketEnabled && <InlineTicket token={p.token} guestName={p.guestName} seats={seats} preview={p.preview} />}
      </div>
    );
  }

  if (p.deadlinePassed) {
    return <p className="rsvp-closed">Les confirmations sont closes. Contactez directement les organisateurs.</p>;
  }

  return (
    <form className="rsvp-form" onSubmit={submit}>
      <p className="rsvp-for">
        Invitation pour <strong>{p.guestName}</strong>
        {p.maxSeats > 1 && ` · ${p.maxSeats} places`}
      </p>

      <div className="rsvp-choice">
        <button type="button" className={`choice ${attending === true ? 'is-active' : ''}`} onClick={() => setAttending(true)}>
          Avec joie, je serai là
        </button>
        <button type="button" className={`choice ${attending === false ? 'is-active' : ''}`} onClick={() => setAttending(false)}>
          Je ne pourrai pas venir
        </button>
      </div>

      {attending && p.maxSeats > 1 && (
        <label className="field">
          <span>Nombre de personnes présentes</span>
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
        <span>Un petit mot (facultatif)</span>
        <textarea value={message} onChange={(e) => setMessage(e.target.value)} rows={3} maxLength={500} />
      </label>

      {error && <p className="form-error">{error}</p>}

      <button className="btn btn-primary" disabled={sending}>
        {sending ? 'Envoi…' : 'Envoyer ma réponse'}
      </button>
      {p.deadlineLabel && <p className="rsvp-deadline">Merci de répondre avant le {p.deadlineLabel}</p>}
    </form>
  );
}
