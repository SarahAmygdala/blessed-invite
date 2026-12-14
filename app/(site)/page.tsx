import Link from 'next/link';
import CatalogGrid from '@/components/site/CatalogGrid';
import { CATALOG } from '@/lib/catalog';
import { formatAr } from '@/lib/plans';

/** Accueil : le catalogue tout de suite, l'essentiel en une ligne à la fin */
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

      <section className="s-wrap s-strip" id="comment-ca-marche">
        <ol className="s-strip-steps">
          <li>
            <b>1</b> Choisissez un modèle
          </li>
          <li>
            <b>2</b> Remplissez le formulaire
          </li>
          <li>
            <b>3</b> Partagez sur WhatsApp
          </li>
        </ol>
        <div className="s-strip-cta">
          <span>Dès {formatAr(60000)} · paiement unique</span>
          <Link href="/offres" className="s-btn s-btn-outline s-btn-sm">
            Voir les offres
          </Link>
          <Link href="/commander" className="s-btn s-btn-gold s-btn-sm">
            Commander
          </Link>
        </div>
      </section>
    </main>
  );
}
