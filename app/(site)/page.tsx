import Link from 'next/link';
import HeroPhone from '@/components/site/HeroPhone';
import { PLANS, formatAr } from '@/lib/plans';
import CatalogGrid from '@/components/site/CatalogGrid';
import { CATALOG } from '@/lib/catalog';
import WhatWeDo from '@/components/site/WhatWeDo';
import GoldWave from '@/components/site/GoldWave';
import PricingCards from '@/components/site/PricingCards';

/** Accueil : la promesse et une enveloppe qui s’ouvre, puis le catalogue, puis le voyage d’une invitation et les offres */
export default function Home() {
  return (
    <main className="s-cat-page s-nuit">
      {/* Nuit et poussière d’or, jusqu’à la vague dorée */}
      <div className="s-paper">
        <section className="s-wrap s-welcome">
          <div className="s-welcome-copy">
            <h1>
              Invitations digitales <span className="s-gold-text">animées</span>
            </h1>
            <p className="s-welcome-lead">Vos invités touchent l’enveloppe et découvrent votre invitation. Elle se partage sur WhatsApp, sans application à installer.</p>
            <div className="s-welcome-actions">
              <Link href="/commander" className="s-btn s-btn-gold">
                Créer mon invitation
              </Link>
              <a href="#modeles" className="s-btn s-btn-outline">
                Voir les modèles
              </a>
            </div>
            <p className="s-welcome-price">
              Dès <strong>{formatAr(PLANS.essentiel.price)}</strong> · paiement unique
            </p>
          </div>
          <HeroPhone />
        </section>

        <section className="s-wrap s-welcome-models" id="modeles">
          <CatalogGrid items={CATALOG} limit={8} />
        </section>

        {/* Comment ça marche : le voyage d’une invitation, du premier clic au jour J */}
        <GoldWave />
      </div>
      <WhatWeDo id="comment-ca-marche">
        <div className="s-home-offers">
          <h2>
            Trois offres, <em>un seul paiement</em>
          </h2>
          <p>Tous les modèles sont disponibles avec toutes les offres.</p>
          <PricingCards night />
        </div>
      </WhatWeDo>
    </main>
  );
}
