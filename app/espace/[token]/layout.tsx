import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { findClientEvent } from '@/lib/espace';
import { accessFor } from '@/lib/accounts';
import AuthCard from '@/components/account/AuthCard';
import { store } from '@/lib/store';
import { getPlan } from '@/lib/plans';
import { EVENT_TYPE_LABELS, eventTitle, formatLongDate } from '@/lib/format';
import { whatsappLink } from '@/lib/site';
import EspaceShell from './EspaceShell';
import './espace.css';
import './espace-mobile.css';
import './dashboard.css';
import './tables.css';
import './invites.css';
import './changes.css';
import './account.css';
import './responsive.css';
import './vivid.css';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Mon espace — Blessed Invite', robots: { index: false, follow: false } };

/** Espace client : accessible uniquement par le lien secret envoyé au client. */
export default async function EspaceLayout({ children, params }: { children: React.ReactNode; params: Promise<{ token: string }> }) {
  const { token } = await params;
  const event = await findClientEvent(token);
  if (!event) notFound();

  // Accès : première ouverture → créer le mot de passe ; compte existant → se connecter
  const access = await accessFor(event);
  const label = `${EVENT_TYPE_LABELS[event.type]} · ${eventTitle(event.content.hosts)}`;
  if (access.state === 'setup') return <AuthCard mode="setup" token={token} email={event.clientEmail} name={event.clientName} eventLabel={label} />;
  if (access.state === 'login') return <AuthCard mode="login" token={token} email={access.email} eventLabel={label} />;
  const account = access.account;
  const otherEvents = account ? (await store.listEventsByClientEmail(account.email)).length - 1 : 0;
  // Vue admin : le client a-t-il déjà créé son compte ? (pour expliquer ce qu'il verra)
  const hasAccount = access.viaAdmin && event.clientEmail ? !!(await store.getAccountByEmail(event.clientEmail)) : !!account;

  const plan = getPlan(event.plan);
  const days = Math.ceil((new Date(event.content.date).getTime() - Date.now()) / 86400000);
  // Réponses modifiées pas encore vues : pastille sur « Invités » dans le menu
  const changes = plan.perGuestLinks ? (await store.listGuests(event.id)).filter((g) => g.changeSeen === false).length : 0;

  return (
    <EspaceShell
      token={token}
      title={eventTitle(event.content.hosts)}
      eventType={event.type}
      subtitle={`${EVENT_TYPE_LABELS[event.type]} · Offre ${plan.name}`}
      date={formatLongDate(event.content.date)}
      days={days}
      invitationPath={`/e/${event.slug}`}
      helpLink={whatsappLink('Bonjour Blessed Invite, j’ai une question sur mon invitation.')}
      features={{ guests: plan.perGuestLinks, tables: plan.tables, dayJ: plan.qrTicket }}
      draft={event.status === 'draft'}
      changes={changes}
      account={account ? { name: account.name, email: account.email, otherEvents } : undefined}
      viaAdmin={access.viaAdmin}
      hasAccount={hasAccount}
    >
      {children}
    </EspaceShell>
  );
}
