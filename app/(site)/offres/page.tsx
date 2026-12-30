import type { Metadata } from 'next';
import PricingCards from '@/components/site/PricingCards';
import Faq from '@/components/site/Faq';
import GoldWave from '@/components/site/GoldWave';
import PriceCalculator from './PriceCalculator';
import { PLANS, EXTRA_PACKS, formatAr } from '@/lib/plans';

export const metadata: Metadata = {
  title: 'Offres & tarifs — Blessed Invite',
  description: 'Essentiel, RSVP ou Premium : comparez nos offres d’invitations digitales avec confirmation de présence et billet QR code.',
};

type Row = { label: string; values: [boolean | string, boolean | string, boolean | string] };

const ROWS: Row[] = [
  { label: 'Invitation animée (enveloppe, musique)', values: [true, true, true] },
  { label: 'Programme, lieu & carte, tenue, compte à rebours', values: [true, true, true] },
  { label: 'Lien de partage', values: ['1 lien unique', '1 lien par invité', '1 lien par invité'] },
  { label: 'Nom de l’invité sur l’enveloppe', values: [false, true, true] },
  { label: 'Confirmation de présence (RSVP)', values: [false, true, true] },
  { label: 'Suivi : ouvertures, réponses, export Excel', values: [false, true, true] },
  { label: 'Invitations incluses', values: ['—', '200', '200'] },
  { label: 'Billet d’entrée QR code', values: [false, false, true] },
  { label: 'Contrôle des entrées le jour J', values: [false, false, true] },
  { label: 'Gestion des tables', values: [false, false, 'Offerte'] },
];

function Cell({ v }: { v: boolean | string }) {
  if (v === true) return <td className="yes">✓</td>;
  if (v === false) return <td className="no">—</td>;
  return <td>{v}</td>;
}

export default function OffersPage() {
  const plans = Object.values(PLANS);
  return (
    <main className="s-nuit">
      <div className="s-paper">
      <section className="s-wrap s-cat-head">
        <h1>
          Offres & <span className="s-gold-text">tarifs</span>
        </h1>
        <p>Un paiement unique par événement, sans abonnement. Tous les modèles sont disponibles avec toutes les offres.</p>
      </section>
      <section className="s-section s-offers-cards">
        <div className="s-wrap">
          <PricingCards night />
        </div>
      </section>
        <GoldWave light />
      </div>

      <div className="s-day">

      <section className="s-section">
        <div className="s-wrap">
          <div className="s-section-head">
            <h2>Comparer les offres</h2>
          </div>
          <div className="s-table-scroll">
            <table className="s-compare">
              <thead>
                <tr>
                  <th />
                  {plans.map((p) => (
                    <th key={p.id}>
                      {p.name}
                      <div style={{ fontFamily: 'var(--font-sans)', fontSize: '0.85rem', color: 'var(--gold-deep)', fontWeight: 600 }}>{formatAr(p.price)}</div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {ROWS.map((r) => (
                  <tr key={r.label}>
                    <td>{r.label}</td>
                    {r.values.map((v, i) => (
                      <Cell key={i} v={v} />
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="s-extra">
            Invitations supplémentaires (RSVP et Premium) : +{EXTRA_PACKS[0].guests} pour {formatAr(EXTRA_PACKS[0].price)}, +{EXTRA_PACKS[1].guests} pour{' '}
            {formatAr(EXTRA_PACKS[1].price)}. Une invitation peut couvrir plusieurs personnes (couple, famille).
          </p>
        </div>
      </section>

      <section className="s-section">
        <div className="s-wrap">
          <div className="s-section-head">
            <h2>Calculez votre prix</h2>
            <p className="s-lead">Indiquez le nombre d’invitations (foyers) que vous souhaitez envoyer.</p>
          </div>
          <PriceCalculator />
        </div>
      </section>

      <section className="s-section s-section-tint" id="faq">
        <div className="s-wrap">
          <div className="s-section-head">
            <h2>Questions fréquentes</h2>
          </div>
          <Faq />
        </div>
      </section>
      </div>
    </main>
  );
}
