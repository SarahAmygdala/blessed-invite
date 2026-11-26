'use client';
import { FAMILY_SUGGESTIONS, MAX_FAMILY } from '@/lib/order-labels';
import type { FamilyMember } from '@/lib/types';

/** Saisie des membres de la famille : rôles suggérés selon l'événement + lignes libres. */
export default function FamilyEditor({ eventType, members, onChange }: { eventType: string; members: FamilyMember[]; onChange: (m: FamilyMember[]) => void }) {
  const suggestions = (FAMILY_SUGGESTIONS[eventType] ?? FAMILY_SUGGESTIONS.autre).filter((r) => !members.some((m) => m.role === r));
  const full = members.length >= MAX_FAMILY;
  const update = (i: number, patch: Partial<FamilyMember>) => onChange(members.map((m, j) => (j === i ? { ...m, ...patch } : m)));

  return (
    <div className="s-family">
      {suggestions.length > 0 && !full && (
        <div className="s-family-chips">
          {suggestions.map((role) => (
            <button key={role} type="button" className="s-palette-preset" onClick={() => onChange([...members, { role, names: '' }])}>
              + {role}
            </button>
          ))}
        </div>
      )}

      {members.map((m, i) => (
        <div key={i} className="s-family-row">
          <input className="s-input" value={m.role} onChange={(e) => update(i, { role: e.target.value })} placeholder="Rôle (ex. Témoins)" maxLength={60} aria-label={`Rôle ${i + 1}`} />
          <input
            className="s-input"
            value={m.names}
            onChange={(e) => update(i, { names: e.target.value })}
            placeholder="Noms (ex. M. et Mme Rakoto)"
            maxLength={160}
            aria-label={`Noms ${i + 1}`}
            autoFocus={!m.names && i === members.length - 1}
          />
          <button type="button" className="s-family-remove" onClick={() => onChange(members.filter((_, j) => j !== i))} aria-label={`Retirer la ligne ${i + 1}`}>
            ×
          </button>
        </div>
      ))}

      {!full && (
        <button type="button" className="s-palette-add" onClick={() => onChange([...members, { role: '', names: '' }])}>
          + Ajouter une ligne
        </button>
      )}
      <small className="s-picker-hint">
        {members.length} / {MAX_FAMILY} · Les lignes sans nom ne sont pas affichées.
      </small>
    </div>
  );
}
