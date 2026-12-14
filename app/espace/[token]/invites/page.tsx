import PageHelp from '../PageHelp';
import { notFound, redirect } from 'next/navigation';
import { store } from '@/lib/store';
import { getClientEvent } from '@/lib/espace';
import { getPlan, guestLimit } from '@/lib/plans';
import { eventTitle } from '@/lib/format';
import { tableUsage } from '@/lib/tables';
import { changeItems } from '@/lib/rsvp-changes';
import ChangesAlert from '../ChangesAlert';
import InvitesClient from './InvitesClient';

export const dynamic = 'force-dynamic';

export default async function InvitesPage({ params, searchParams }: { params: Promise<{ token: string }>; searchParams: Promise<{ filtre?: string }> }) {
  const { token } = await params;
  const { filtre } = await searchParams;
  const event = await getClientEvent(token);
  // Pas d'accès (non connecté) : le layout affiche la création du mot de passe ou la connexion
  if (!event) return null;
  const plan = getPlan(event.plan);
  if (!plan.perGuestLinks) redirect(`/espace/${token}`);

  const guests = await store.listGuests(event.id);
  return (
    <>
    <PageHelp
      id="invites"
      title="Vos invités en 3 temps"
      steps={[
        <span key="s1"><strong>Ajoutez</strong> chaque foyer (un couple, une famille = une invitation), un par un ou depuis Excel.</span>,
        <span key="s2"><strong>Envoyez</strong> à chacun son lien personnel : touchez « WhatsApp » sur sa ligne.</span>,
        <span key="s3"><strong>Suivez</strong> qui a ouvert et qui a répondu, puis relancez en un toucher ceux qui tardent.</span>,
      ]}
    />
    <ChangesAlert token={token} items={changeItems(guests, plan.tables)} tablesHref={plan.tables ? `/espace/${token}/tables` : undefined} demo={!!event.isDemo} />
    <InvitesClient
      token={token}
      slug={event.slug}
      title={eventTitle(event.content.hosts)}
      guests={guests}
      limit={guestLimit(event)}
      tables={plan.tables ? tableUsage(event.tables ?? [], guests) : null}
      ticket={plan.qrTicket}
      initialFilter={filtre}
      draft={event.status === 'draft' && !event.isDemo}
    />
    </>
  );
}
