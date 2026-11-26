import QRCode from 'qrcode';
import { store } from '@/lib/store';
import { getPlan } from '@/lib/plans';
import { ticketPayload } from '@/lib/tokens';
import { accessFor } from '@/lib/accounts';

export const dynamic = 'force-dynamic';

const svg = (body: string) =>
  new Response(body, { headers: { 'Content-Type': 'image/svg+xml', 'Cache-Control': 'private, no-store' } });

/**
 * QR code du billet d'entrée, affiché directement dans l'invitation après une réponse « oui ».
 * Seulement pour un invité qui a confirmé (ou une démo), et si l'offre comprend le billet QR.
 * « APERCU » : QR d'exemple (sans valeur) pour l'aperçu du formulaire.
 */
export async function GET(_req: Request, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const opts = { type: 'svg' as const, errorCorrectionLevel: 'M' as const, margin: 1, color: { dark: '#2a2224', light: '#ffffff' } };

  if (token === 'APERCU') return svg(await QRCode.toString('Blessed Invite — billet d’exemple', opts));

  const guest = await store.getGuestByToken(token.toUpperCase());
  if (!guest) return new Response('Introuvable', { status: 404 });
  const event = await store.getEvent(guest.eventId);
  if (!event || !getPlan(event.plan).qrTicket) return new Response('Introuvable', { status: 404 });
  // Brouillon : pas de billet pour les invités (le client et l'admin gardent l'aperçu)
  if (event.status === 'draft' && !event.isDemo && (await accessFor(event)).state !== 'ok') return new Response('Introuvable', { status: 404 });
  if (guest.status !== 'yes' && !event.isDemo) return new Response('Présence non confirmée', { status: 403 });

  return svg(await QRCode.toString(ticketPayload(guest.token), opts));
}
