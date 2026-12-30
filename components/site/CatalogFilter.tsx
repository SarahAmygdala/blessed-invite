'use client';
import { useEffect, useRef, useState } from 'react';

export interface FilterOption {
  /** Vide : tous les événements */
  type?: string;
  label: string;
  count: number;
}

/** Filtre du catalogue : les mots seuls, sur un fil d'or dont la lumière glisse sous le choix */
export default function CatalogFilter({ options, value, onChange }: { options: FilterOption[]; value?: string; onChange: (type?: string) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const [pill, setPill] = useState<{ x: number; w: number }>();

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const place = () => {
      const b = el.querySelector<HTMLElement>('[aria-pressed="true"]');
      if (b) setPill({ x: b.offsetLeft, w: b.offsetWidth });
    };
    place();
    const ro = new ResizeObserver(place);
    el.querySelectorAll('button').forEach((b) => ro.observe(b));
    return () => ro.disconnect();
  }, [value]);

  return (
    <div
      ref={ref}
      className={`s-filter ${pill ? 'is-ready' : ''}`}
      role="group"
      aria-label="Filtrer par événement"
      style={pill && ({ '--x': `${pill.x}px`, '--w': `${pill.w}px` } as React.CSSProperties)}
    >
      <span className="s-filter-pill" aria-hidden="true" />
      {options.map((o) => (
        <button key={o.label} type="button" data-type={o.type} aria-label={`${o.label}, ${o.count} ${o.count > 1 ? 'modèles' : 'modèle'}`} aria-pressed={value === o.type} onClick={() => onChange(o.type)}>
          <span className="s-filter-label">{o.label}</span>
          <span className="s-filter-count">
            {o.count}
            {o.count > 1 ? ' modèles' : ' modèle'}
          </span>
        </button>
      ))}
    </div>
  );
}
