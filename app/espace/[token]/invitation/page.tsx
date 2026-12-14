import PageHelp from '../PageHelp';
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
    <>
    <PageHelp
      id="invitation"
      title="Modifier votre invitation"
      steps={[
        <span key="s1"><strong>Touchez une rubrique</strong> (Noms, Date, Lieu, Programme…) pour aller directement à ses champs.</span>,
        <span key="s2"><strong>Modifiez</strong> : l’aperçu à droite se met à jour pour vous montrer le résultat.</span>,
        <span key="s3"><strong>Enregistrez</strong> : vos invités voient les changements tout de suite, sur le même lien.</span>,
      ]}
    />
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
    </>
  );
}
