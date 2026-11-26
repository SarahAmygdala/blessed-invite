import { notFound } from 'next/navigation';
import { getClientEvent } from '@/lib/espace';
import { getPlan } from '@/lib/plans';
import { whatsappLink } from '@/lib/site';
import { contentToForm } from '@/lib/invitation-form';
import EditInvitation from './EditInvitation';

export const dynamic = 'force-dynamic';

export default async function InvitationPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const event = await getClientEvent(token);
  // Pas d'accès (non connecté) : le layout affiche la création du mot de passe ou la connexion
  if (!event) return null;

  return (
    <EditInvitation
      initial={contentToForm(event.content)}
      saveUrl={`/api/espace/${token}/content`}
      uploadUrl={`/api/espace/${token}/upload`}
      invitationPath={`/e/${event.slug}`}
      hasRsvp={getPlan(event.plan).rsvp}
      demo={!!event.isDemo}
      eventType={event.type}
      helpLink={whatsappLink('Bonjour Blessed Invite, je souhaite modifier les prénoms ou le modèle de mon invitation.')}
    />
  );
}
