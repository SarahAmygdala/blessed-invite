'use client';
import { useEffect, useState } from 'react';
import { useFeedback } from '@/components/ui/feedback';
import EmailAlerts from '@/components/ui/EmailAlerts';

/** Lien privé de l'espace client : copier, ouvrir, ou envoyer au client sur WhatsApp. */
export default function ClientAccess({
  token,
  clientName,
  clientPhone,
  title,
  eventId,
  clientEmail,
  emailAlerts,
  rsvp,
}: {
  token: string;
  clientName: string;
  clientPhone?: string;
  title: string;
  eventId: string;
  clientEmail?: string;
  emailAlerts?: boolean;
  /** Offre avec réponses en ligne : les alertes e-mail ont un sens */
  rsvp: boolean;
}) {
  const path = `/espace/${token}`;
  const [url, setUrl] = useState(path);
  const [copied, setCopied] = useState(false);
  const { toast } = useFeedback();
  useEffect(() => setUrl(window.location.origin + path), [path]);

  const phone = (clientPhone ?? '').replace(/\D/g, '').replace(/^0/, '261');
  const message = `Bonjour ${clientName},\n\nVoici votre espace personnel Blessed Invite pour « ${title} » :\n${url}\n\nÀ la première ouverture, choisissez votre mot de passe${clientEmail ? ` (votre identifiant : ${clientEmail})` : ''}. Ensuite, connectez-vous quand vous voulez : tous vos événements seront réunis dans votre compte.\n\nVous pourrez y ajouter vos invités, leur envoyer leur invitation sur WhatsApp, suivre les réponses et préparer votre plan de table.`;

  return (
    <div className="card" style={{ marginBottom: '1.5rem' }}>
      <div className="label">Espace client</div>
      <p className="hint" style={{ marginTop: 0 }}>
        À la première ouverture, le client crée son mot de passe ; ensuite il se connecte avec son e-mail et retrouve tous ses événements. Vous (admin connecté) pouvez ouvrir cet espace sans son mot de passe.
      </p>
      <div className="share-link">
        <input className="input" readOnly value={url} onFocus={(e) => e.target.select()} />
        <button
          className="btn"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(url);
              setCopied(true);
              toast('Lien de l’espace client copié');
              setTimeout(() => setCopied(false), 1500);
            } catch {
              toast('Copie impossible', 'error');
            }
          }}
        >
          {copied ? 'Copié ✓' : 'Copier'}
        </button>
        <a className="btn" href={path} target="_blank" rel="noreferrer">
          Ouvrir
        </a>
        {phone.length >= 11 && (
          <a className="btn btn-gold" href={`https://wa.me/${phone}?text=${encodeURIComponent(message)}`} target="_blank" rel="noreferrer">
            Envoyer au client (WhatsApp)
          </a>
        )}
      </div>
      {rsvp && (
        <div className="ea-wrap">
          <EmailAlerts mode="admin" url={`/api/admin/events/${eventId}`} email={clientEmail ?? ''} enabled={emailAlerts !== false} />
        </div>
      )}
    </div>
  );
}
