import Link from 'next/link';
import { pageNumbers } from '@/lib/paginate';
import './pagination.css';

interface Props {
  page: number;
  pageCount: number;
  total: number;
  from: number;
  to: number;
  /** Mot au pluriel pour le résumé : « 21–40 sur 96 invités ». */
  noun?: string;
  /** Pages serveur : un lien par page (garde les filtres dans l'adresse). */
  hrefFor?: (page: number) => string;
  /** Pages dans le navigateur : appelée au clic. */
  onPage?: (page: number) => void;
  /** id de l'élément à faire défiler en vue après un changement de page (mode boutons). */
  anchor?: string;
  className?: string;
}

/**
 * Pagination commune (admin et espace client).
 * Composant sans état : il fonctionne côté serveur (liens) comme dans un composant client (boutons).
 */
export default function Pagination({ page, pageCount, total, from, to, noun = 'éléments', hrefFor, onPage, anchor, className = '' }: Props) {
  if (pageCount <= 1) return null;

  const Item = ({ p, label, children, disabled, current }: { p: number; label: string; children: React.ReactNode; disabled?: boolean; current?: boolean }) => {
    const cls = `pg-btn ${current ? 'is-current' : ''}`;
    if (disabled) return <span className={`${cls} is-disabled`} aria-hidden="true">{children}</span>;
    if (hrefFor)
      return (
        <Link href={hrefFor(p)} className={cls} aria-label={label} aria-current={current ? 'page' : undefined}>
          {children}
        </Link>
      );
    return (
      <button
        type="button"
        className={cls}
        aria-label={label}
        aria-current={current ? 'page' : undefined}
        onClick={() => {
          onPage?.(p);
          // Revenir en haut de la liste pour lire la nouvelle page
          if (anchor) document.getElementById(anchor)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }}
      >
        {children}
      </button>
    );
  };

  return (
    <nav className={`pg ${className}`} aria-label="Pagination">
      <p className="pg-summary">
        {from}–{to} sur {total} {noun}
      </p>
      <div className="pg-pages">
        <Item p={page - 1} label="Page précédente" disabled={page <= 1}>
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            <path d="m15 6-6 6 6 6" />
          </svg>
        </Item>
        {pageNumbers(page, pageCount).map((p, i) =>
          p === null ? (
            <span key={`gap-${i}`} className="pg-gap" aria-hidden="true">
              …
            </span>
          ) : (
            <Item key={p} p={p} label={`Page ${p}`} current={p === page}>
              {p}
            </Item>
          ),
        )}
        <Item p={page + 1} label="Page suivante" disabled={page >= pageCount}>
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            <path d="m9 6 6 6-6 6" />
          </svg>
        </Item>
      </div>
    </nav>
  );
}
