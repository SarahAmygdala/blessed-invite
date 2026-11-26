import { notFound } from 'next/navigation';
import { store } from '@/lib/store';
import { getClientEvent } from '@/lib/espace';
import { getPlan } from '@/lib/plans';
import { eventTitle } from '@/lib/format';
import Scanner from '@/components/Scanner';

export const dynamic = 'force-dynamic';

export default async function JourJPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const event = await getClientEvent(token);
  // Pas d'accès (non connecté) : le layout affiche la création du mot de passe ou la connexion
  if (!event) return null;

  if (!getPlan(event.plan).qrTicket) {
    return (
      <section className="cs-card cs-empty-state">
        <h2>Jour J</h2>
        <p>Le billet QR code et le contrôle des entrées font partie de l’offre Premium. Écrivez-nous sur WhatsApp si vous souhaitez en profiter.</p>
      </section>
    );
  }

  const guests = await store.listGuests(event.id);
  const expected = guests.filter((g) => g.status === 'yes');
  const inside = expected.filter((g) => g.checkedInAt);
  const seatsExpected = expected.reduce((s, g) => s + g.seatsConfirmed, 0);
  const seatsInside = inside.reduce((s, g) => s + g.seatsConfirmed, 0);

  return (
    <>
      <section className="cs-pagehead">
        <div>
          <h2>Jour J : contrôle des entrées</h2>
          <p>Confiez cette page à la personne qui accueille vos invités. Elle scanne le QR code du billet sur leur téléphone.</p>
        </div>
      </section>

      <section className="cs-stats cs-stats-3">
        <div className="cs-stat cs-stat-yes">
          <span className="cs-stat-num">{seatsInside}</span>
          <span className="cs-stat-label">
            Personnes entrées
            <br />
            <small>{inside.length} invitation(s)</small>
          </span>
        </div>
        <div className="cs-stat">
          <span className="cs-stat-num">{seatsExpected}</span>
          <span className="cs-stat-label">Personnes attendues</span>
          <span className="cs-bar">
            <i style={{ width: `${seatsExpected ? Math.min(100, (seatsInside / seatsExpected) * 100) : 0}%` }} />
          </span>
        </div>
        <div className="cs-stat">
          <span className="cs-stat-num">{Math.max(0, seatsExpected - seatsInside)}</span>
          <span className="cs-stat-label">Pas encore arrivées</span>
        </div>
      </section>

      <div className="cs-grid-2">
        <section className="cs-card cs-scanner">
          <Scanner events={[{ id: event.id, title: eventTitle(event.content.hosts) }]} initialEventId={event.id} endpoint={`/api/espace/${token}/checkin`} title="Scanner un billet" />
        </section>
        <section className="cs-card">
          <h3 className="cs-card-title">Comment ça marche</h3>
          <ol className="cs-howto">
            <li>Autorisez l’accès à la caméra quand le téléphone le demande.</li>
            <li>Visez le QR code du billet : le résultat s’affiche en une seconde.</li>
            <li>
              <strong className="ok">Vert</strong> : bienvenue, la table s’affiche. <strong className="warn">Orange</strong> : billet déjà utilisé ou présence non
              confirmée. <strong className="bad">Rouge</strong> : billet non valide.
            </li>
            <li>Sans caméra, tapez le code inscrit sous le QR code.</li>
          </ol>
          <p className="cs-hint">Astuce : ouvrez cette page la veille pour vérifier que la caméra fonctionne, et gardez le téléphone chargé.</p>
        </section>
      </div>
    </>
  );
}
