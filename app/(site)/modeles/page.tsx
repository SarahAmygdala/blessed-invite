import type { Metadata } from 'next';
import CatalogGrid from '@/components/site/CatalogGrid';
import { CATALOG } from '@/lib/catalog';
import WhatWeDo from '@/components/site/WhatWeDo';
import GoldWave from '@/components/site/GoldWave';

export const metadata: Metadata = {
  title: 'Modèles d’invitations — Blessed Invite',
  description: 'Découvrez nos modèles d’invitations digitales pour mariage, anniversaire, baptême et réussite. Testez-les en direct.',
};

/** Catalogue complet : la même grille que l'accueil, filtrable par événement (?type=mariage…) */
export default async function ModelsPage({ searchParams }: { searchParams: Promise<{ type?: string }> }) {
  const { type } = await searchParams;
  return (
    <main className="s-cat-page s-nuit">
      <div className="s-paper">
      <section className="s-wrap s-cat-head">
        <h1>Nos modèles</h1>
        <p>Tous les modèles sont disponibles avec toutes nos offres. Touchez-en un pour ouvrir sa démo.</p>
      </section>
      <section className="s-wrap">
        <CatalogGrid key={type ?? 'tous'} items={CATALOG} initialType={type} />
      </section>
        <GoldWave />
      </div>
      {/* Ce que nous faisons : le voyage d'une invitation, du premier clic au jour J */}
      <WhatWeDo />
    </main>
  );
}
