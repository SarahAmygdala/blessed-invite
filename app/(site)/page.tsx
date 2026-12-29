import CatalogGrid from '@/components/site/CatalogGrid';
import { CATALOG } from '@/lib/catalog';
import WhatWeDo from '@/components/site/WhatWeDo';

/** Accueil : le catalogue tout de suite, puis le voyage d’une invitation */
export default function Home() {
  return (
    <main className="s-cat-page">
      <section className="s-wrap s-cat-head">
        <h1>
          Invitations digitales <span className="s-gold-text">animées</span>
        </h1>
        <p>Touchez un modèle pour ouvrir sa démo, comme vos invités.</p>
      </section>

      <section className="s-wrap">
        <CatalogGrid items={CATALOG} />
      </section>

      {/* Comment ça marche : le voyage d’une invitation, du premier clic au jour J */}
      <WhatWeDo id="comment-ca-marche" />
    </main>
  );
}
