import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import ModelDemo from '@/components/site/ModelDemo';
import { CatalogCard } from '@/components/site/CatalogGrid';
import { CATALOG } from '@/lib/catalog';
import { EVENT_TYPE_LABELS } from '@/lib/format';
import { PLANS, formatAr } from '@/lib/plans';
import { whatsappLink } from '@/lib/site';

/** Ce que contient chaque modèle, quelle que soit l'offre (le reste dépend de l'offre) */
const INCLUDED = [
  'Enveloppe animée qui s’ouvre au toucher',
  'Votre musique dès l’ouverture',
  'Compte à rebours et ajout à l’agenda',
  'Programme de la journée',
  'Lieu avec carte et itinéraire',
  'Galerie de photos',
  'Dress code et palette de couleurs',
  'En français, malgache et anglais',
];

const find = (id: string) => CATALOG.find((c) => c.id === id && c.demoPath);

export function generateStaticParams() {
  return CATALOG.filter((c) => c.demoPath).map((c) => ({ id: c.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const m = find((await params).id);
  if (!m) return {};
  const title = `${m.name} — Invitation ${EVENT_TYPE_LABELS[m.type].toLowerCase()} digitale | Blessed Invite`;
  return {
    title,
    description: m.description,
    alternates: { canonical: `/modeles/${m.id}` },
    openGraph: { title, description: m.description, images: [{ url: `/og/${m.id}.jpg`, width: 1200, height: 630 }] },
  };
}

/** Fiche d'un modèle : la démo en direct dans un téléphone, le détail, puis des modèles proches */
export default async function ModelPage({ params }: { params: Promise<{ id: string }> }) {
  const m = find((await params).id);
  if (!m) notFound();
  const type = EVENT_TYPE_LABELS[m.type];
  const demoSlug = m.demoPath!.match(/\/e\/([^/?#]+)/)?.[1] ?? '';
  const fromPrice = Math.min(...Object.values(PLANS).map((p) => p.price));
  // Modèles proches : même événement d'abord, puis les autres
  const others = [...CATALOG.filter((c) => c.demoPath && c.id !== m.id && c.type === m.type), ...CATALOG.filter((c) => c.demoPath && c.type !== m.type)].slice(0, 4);
  const [c0, c1, c2] = m.palette;

  return (
    <main className="s-cat-page">
      <section className="s-wrap s-model" data-type={m.type} style={{ ['--t1' as string]: c1 ?? c0, ['--t2' as string]: c0, ['--t3' as string]: c2 ?? c0 }}>
        <nav className="s-crumbs" aria-label="Fil d’Ariane">
          <Link href="/modeles">Modèles</Link>
          <span aria-hidden="true">/</span>
          <Link href={`/modeles?type=${m.type}`}>{type}</Link>
          <span aria-hidden="true">/</span>
          <span>{m.name}</span>
        </nav>

        <ModelDemo
          slug={demoSlug}
          template={m.template}
          type={m.type}
          couple={m.type === 'mariage' || m.type === 'fiancailles'}
          name={m.name}
          fullscreenHref={m.demoPath!}
          head={
            <>
              {m.isNew && <span className="s-cat-badge s-model-badge">Nouveau</span>}
              <p className="s-cat-meta">
                <span className="s-type-chip">{type}</span> · {m.style}
              </p>
              <h1>{m.name}</h1>
              <p className="s-model-desc">{m.description}</p>
            </>
          }
        >
            <p className="s-model-price">
              Dès {formatAr(fromPrice)} · paiement unique · disponible avec toutes les offres. <Link href="/offres">Comparer les offres</Link>
            </p>

            <h2 className="s-model-sub">Inclus dans le modèle</h2>
            <ul className="s-model-list">
              {INCLUDED.map((x) => (
                <li key={x}>{x}</li>
              ))}
            </ul>
            <p className="s-model-more">
              Confirmation de présence, billets QR code et placement des tables selon l’offre.{' '}
              <a href={whatsappLink(`Bonjour, j’ai une question sur le modèle ${m.name} (${type}).`)} target="_blank" rel="noreferrer">
                Une question ? Écrivez-nous sur WhatsApp
              </a>
            </p>
        </ModelDemo>
      </section>

      {others.length > 0 && (
        <section className="s-wrap s-model-others">
          <h2>Vous aimerez aussi</h2>
          <div className="s-cat-grid">
            {others.map((o) => (
              <CatalogCard key={o.id} m={o} />
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
