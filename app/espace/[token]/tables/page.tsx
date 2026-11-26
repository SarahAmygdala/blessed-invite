import { notFound } from 'next/navigation';
import { store } from '@/lib/store';
import { getClientEvent } from '@/lib/espace';
import { getPlan } from '@/lib/plans';
import { changeItems } from '@/lib/rsvp-changes';
import ChangesAlert from '../ChangesAlert';
import TablesClient from './TablesClient';

export const dynamic = 'force-dynamic';

export default async function TablesPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const event = await getClientEvent(token);
  // Pas d'accès (non connecté) : le layout affiche la création du mot de passe ou la connexion
  if (!event) return null;

  if (!getPlan(event.plan).tables) {
    return (
      <section className="cs-card cs-empty-state">
        <h2>Plan de table</h2>
        <p>Le placement des invités à table fait partie de l’offre Premium. Écrivez-nous sur WhatsApp si vous souhaitez en profiter.</p>
      </section>
    );
  }

  const guests = await store.listGuests(event.id);
  // Seuls les changements qui touchent le plan (place libérée, invité à replacer) sont rappelés ici
  const changes = changeItems(guests, true).filter((c) => c.impact);
  return (
    <>
      <ChangesAlert token={token} items={changes} demo={!!event.isDemo} />
      <TablesClient token={token} tables={event.tables ?? []} guests={guests} />
    </>
  );
}
