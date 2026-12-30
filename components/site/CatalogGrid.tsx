'use client';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import type { CatalogItem } from '@/lib/catalog';
import { EVENT_TYPE_LABELS } from '@/lib/format';
import CatalogFilter from './CatalogFilter';

const FILTERS = ['mariage', 'anniversaire', 'bapteme', 'reussite'] as const;

/** Fond de la vitrine de chaque modèle (public/catalog-bg), choisi selon ses couleurs */
const BACKDROP: Record<string, string> = {
  elegance: 'satin-rouge-clair',
  hortensia: 'vert',
  boheme: 'ambre',
  printemps: 'ciel',
  royal: 'or',
  chocolat: 'ambre',
  onyx: 'noir-or',
  sylve: 'vert',
  minuit: 'ciel',
  velours: 'satin-rouge',
  lanterne: 'rubans-or',
  ivoire: 'or',
  prestige: 'noir-or',
  eclat: 'rubans-or',
  amalfi: 'citrons',
  festif: 'paillettes',
  pastel: 'ciel',
};
const backdrop = (template: string) => `url('/catalog-bg/${BACKDROP[template] ?? 'noir-or'}.webp')`;

/** Téléphone dessiné en CSS autour d'une capture de l'invitation (public/posters) */
function Phone({ src, className }: { src: string; className: string }) {
  return (
    <span className={`s-cat-phone ${className}`}>
      <img src={src} alt="" loading="lazy" decoding="async" />
    </span>
  );
}

/**
 * Une bande de l'invitation ouverte (image haute) qui défile toute seule de haut en bas.
 * La seconde bande part du milieu : côte à côte, elles montrent toute l'invitation.
 * La durée suit la longueur de l'invitation.
 */
function Strip({ src, className, offset = 0 }: { src: string; className: string; offset?: number }) {
  const [dur, setDur] = useState<number>();
  const ref = useRef<HTMLImageElement>(null);
  const measure = (img: HTMLImageElement) => setDur(Math.max(10, ((img.naturalHeight / img.naturalWidth) * 440) / 956 * 2.6));
  // L'image peut être chargée avant que React prenne la main : on la mesure aussi au montage
  useEffect(() => {
    if (ref.current?.complete && ref.current.naturalWidth) measure(ref.current);
  }, []);
  return (
    <span className={`s-cat-strip ${className}`} style={dur ? { ['--dur' as string]: `${dur}s`, ['--off' as string]: `${-dur * offset}s` } : undefined}>
      <img
        ref={ref}
        className={`s-cat-scroll ${dur ? 'is-ready' : ''}`}
        src={src}
        alt=""
        loading="lazy"
        decoding="async"
        onLoad={(e) => measure(e.currentTarget)}
      />
    </span>
  );
}

/**
 * La vitrine d'un modèle seule (fond d'ambiance, téléphone ouvert sur l'accueil, deux bandes qui défilent),
 * réutilisée par le choix du modèle de la page « Commander ».
 */
export function Showcase({ id, template, className = '' }: { id: string; template: string; className?: string }) {
  return (
    <span className={`s-cat-tile is-showcase ${className}`} style={{ ['--bd' as string]: backdrop(template) }}>
      <span className="s-cat-phones">
        <Phone src={`/posters/${id}.webp`} className="is-front" />
        <Strip src={`/posters/${id}-scroll.webp`} className="is-a" />
        <Strip src={`/posters/${id}-scroll.webp`} className="is-b" offset={0.5} />
      </span>
    </span>
  );
}

export function CatalogCard({ m }: { m: CatalogItem }) {
  const label = `${m.name} — ${EVENT_TYPE_LABELS[m.type]}`;
  const [c0, c1, c2] = m.palette;
  const tile = { ['--t1' as string]: c1 ?? c0, ['--t2' as string]: c0, ['--t3' as string]: c2 ?? c0, ['--bd' as string]: backdrop(m.template) };
  if (!m.demoPath) {
    return (
      <article className="s-cat-card is-soon" data-type={m.type}>
        <Link href={`/commander?type=${m.type}`} className="s-cat-tile" style={tile} aria-label={`Me prévenir pour ${label}`}>
          <span className="s-cat-badge is-soon">Bientôt</span>
          <span className="s-cat-soon-name">{m.name}</span>
        </Link>
        <h3 className="s-cat-name">{m.name}</h3>
        <p className="s-cat-meta">
          <span className="s-type-chip">{EVENT_TYPE_LABELS[m.type]}</span> · {m.style}
        </p>
        <p className="s-cat-tag">{m.tagline}</p>
        <Link href={`/commander?type=${m.type}`} className="s-cat-cta is-soft">
          Me prévenir
        </Link>
      </article>
    );
  }
  return (
    <article className="s-cat-card" data-type={m.type}>
      <Link href={`/modeles/${m.id}`} className="s-cat-tile" style={tile} aria-label={`Découvrir ${label}`}>
        {m.isNew && <span className="s-cat-badge">Nouveau</span>}
        {/* Vitrine : le téléphone ouvert sur l'accueil, puis l'invitation entière en deux bandes qui défilent */}
        <span className="s-cat-phones">
          <Phone src={`/posters/${m.id}.webp`} className="is-front" />
          <Strip src={`/posters/${m.id}-scroll.webp`} className="is-a" />
          <Strip src={`/posters/${m.id}-scroll.webp`} className="is-b" offset={0.5} />
        </span>
        <span className="s-cat-demo">Découvrir</span>
      </Link>
      <h3 className="s-cat-name">
        <Link href={`/modeles/${m.id}`}>{m.name}</Link>
      </h3>
      <p className="s-cat-meta">
        <span className="s-type-chip">{EVENT_TYPE_LABELS[m.type]}</span> · {m.style}
      </p>
      <p className="s-cat-tag">{m.tagline}</p>
      <Link href={`/commander?modele=${m.template}&type=${m.type}`} className="s-cat-cta">
        Choisir ce modèle
      </Link>
    </article>
  );
}

/**
 * Catalogue de l'accueil et de /modeles : filtres par événement puis grille de cartes.
 * `limit` (accueil) : les premiers modèles seulement, puis un bouton vers le catalogue complet.
 */
export default function CatalogGrid({ items, initialType, limit }: { items: CatalogItem[]; initialType?: string; limit?: number }) {
  const [type, setType] = useState<string | undefined>(initialType);
  const grid = useRef<HTMLDivElement>(null);
  const chosen = useRef(false);
  const choose = (t?: string) => {
    chosen.current = true;
    setType(t);
  };
  // Après un choix, les modèles arrivent l'un après l'autre (jamais au premier affichage)
  useEffect(() => {
    if (!chosen.current || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    [...(grid.current?.children ?? [])].forEach((c, i) =>
      c.animate([{ opacity: 0, transform: 'translateY(26px) scale(0.97)' }, { opacity: 1, transform: 'none' }], {
        duration: 520,
        delay: Math.min(i, 8) * 55,
        easing: 'cubic-bezier(0.2, 0.9, 0.25, 1)',
        fill: 'backwards',
      }),
    );
  }, [type]);
  const shown = items.filter((c) => !type || c.type === type);
  // Ordre : les nouveautés, puis les autres modèles, les « bientôt » à la fin
  const rank = (c: CatalogItem) => (!c.demoPath ? 3 : c.isNew ? 0 : 1);
  shown.sort((a, b) => rank(a) - rank(b));
  const count = (t?: string) => items.filter((c) => !t || c.type === t).length;
  return (
    <>
      <CatalogFilter
        value={type}
        onChange={choose}
        options={[{ label: 'Tous', count: count() }, ...FILTERS.filter((f) => count(f) > 0).map((f) => ({ type: f, label: EVENT_TYPE_LABELS[f], count: count(f) }))]}
      />
      <div className="s-cat-grid" ref={grid}>
        {shown.slice(0, limit).map((m) => (
          <CatalogCard key={m.id} m={m} />
        ))}
      </div>
      {limit && shown.length > limit && (
        <p className="s-cat-more">
          <Link href={type ? `/modeles?type=${type}` : '/modeles'} className="s-btn s-btn-gold">
            Voir les {shown.length} modèles
          </Link>
        </p>
      )}
    </>
  );
}
