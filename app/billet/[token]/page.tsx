import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import QRCode from 'qrcode';
import { store } from '@/lib/store';
import { getPlan } from '@/lib/plans';
import { ticketPayload } from '@/lib/tokens';
import { eventTitle, formatLongDate, formatTime } from '@/lib/format';
import { accessFor } from '@/lib/accounts';
import ComingSoon from '@/components/invite/ComingSoon';
import PrintButton from './PrintButton';
import './ticket.css';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Mon billet — Blessed Invite', robots: { index: false } };

export default async function TicketPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const found = await store.getGuestByToken(token.toUpperCase());
  if (!found) notFound();
  const event = await store.getEvent(found.eventId);
  if (!event) notFound();
  const plan = getPlan(event.plan);
  if (!plan.qrTicket) notFound();
  // Pas encore publiée : pas de billet pour les invités (le client et l'admin gardent l'aperçu)
  if (event.status === 'draft' && !event.isDemo && (await accessFor(event)).state !== 'ok') return <ComingSoon hosts={event.content.hosts} />;

  // En démo, on montre toujours le billet pour que les visiteurs voient le rendu final.
  const guest = event.isDemo && found.status !== 'yes' ? { ...found, status: 'yes' as const, seatsConfirmed: found.maxSeats } : found;

  const c = event.content;
  const backLink = `/e/${event.slug}?g=${guest.token}#rsvp`;

  if (guest.status !== 'yes') {
    return (
      <main className="ticket-page">
        <div className="ticket ticket-empty">
          <p className="ticket-kicker">Billet d’entrée</p>
          <h1>{eventTitle(c.hosts)}</h1>
          <p>
            {guest.status === 'no'
              ? 'Vous avez indiqué ne pas pouvoir venir. Si cela change, modifiez votre réponse.'
              : 'Confirmez d’abord votre présence pour recevoir votre billet.'}
          </p>
          <Link className="ticket-btn" href={backLink}>
            Répondre à l’invitation
          </Link>
        </div>
      </main>
    );
  }

  const qrSvg = await QRCode.toString(ticketPayload(guest.token), {
    type: 'svg',
    errorCorrectionLevel: 'M',
    margin: 1,
    color: { dark: '#3b3a36', light: '#fffdf8' },
  });

  return (
    <main className="ticket-page">
      <div className="ticket">
        <p className="ticket-kicker">Billet d’entrée</p>
        <h1>{eventTitle(c.hosts)}</h1>
        <p className="ticket-headline">{c.headline}</p>

        <div className="ticket-qr" dangerouslySetInnerHTML={{ __html: qrSvg }} />
        <p className="ticket-code">{guest.token}</p>

        <div className="ticket-guest">
          <p className="ticket-name">{guest.name}</p>
          <p>
            Admet <strong>{guest.seatsConfirmed}</strong> {guest.seatsConfirmed > 1 ? 'personnes' : 'personne'}
          </p>
          {plan.tables && guest.table && <p className="ticket-table">{guest.table}</p>}
        </div>

        <div className="ticket-cut" />

        <dl className="ticket-info">
          <div>
            <dt>Date</dt>
            <dd>{formatLongDate(c.date)}</dd>
          </div>
          <div>
            <dt>Heure</dt>
            <dd>{formatTime(c.date)}</dd>
          </div>
          <div>
            <dt>Lieu</dt>
            <dd>
              {c.venue.name}
              <br />
              <small>{c.venue.address}</small>
            </dd>
          </div>
        </dl>

        {guest.checkedInAt && <p className="ticket-used">Billet déjà utilisé à l’entrée</p>}

        <p className="ticket-note">Présentez ce QR code à l’entrée. Faites une capture d’écran pour l’avoir même sans internet.</p>
        <div className="ticket-actions">
          <PrintButton />
          <Link className="ticket-btn ticket-btn-outline" href={backLink}>
            Retour à l’invitation
          </Link>
        </div>
      </div>
    </main>
  );
}
