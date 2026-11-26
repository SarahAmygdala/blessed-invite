'use client';

export const PRESET_PALETTES: { name: string; colors: string[] }[] = [
  { name: 'Champagne', colors: ['#F6F1E7', '#E8D5B5', '#C9A46A'] },
  { name: 'Sauge & or', colors: ['#F6F1E7', '#9CAF88', '#C9A46A'] },
  { name: 'Bordeaux', colors: ['#6B2337', '#E9D2C6', '#C9A46A'] },
  { name: 'Bleu nuit', colors: ['#1D2A44', '#C9A46A', '#F5EFE2'] },
  { name: 'Terracotta', colors: ['#C46A4A', '#E9C9A8', '#6E7B5A'] },
  { name: 'Pastel', colors: ['#DCEBFA', '#F9DDE5', '#FFF7E6'] },
  { name: 'Noir & blanc', colors: ['#111111', '#FFFFFF', '#C9A46A'] },
];

/** Palette de couleurs du dress code : palettes prêtes ou couleurs libres (max N). */
export default function PalettePicker({ colors, onChange, max }: { colors: string[]; onChange: (c: string[]) => void; max: number }) {
  const same = (a: string[], b: string[]) => a.length === b.length && a.every((c, i) => c.toUpperCase() === b[i].toUpperCase());

  return (
    <div className="s-palette">
      <div className="s-palette-presets">
        {PRESET_PALETTES.map((p) => (
          <button key={p.name} type="button" className={`s-palette-preset ${same(colors, p.colors) ? 'is-selected' : ''}`} onClick={() => onChange(p.colors)}>
            <span className="s-palette-dots">
              {p.colors.map((c) => (
                <i key={c} style={{ background: c }} />
              ))}
            </span>
            {p.name}
          </button>
        ))}
      </div>

      <div className="s-palette-custom">
        {colors.map((c, i) => (
          <div key={i} className="s-palette-color">
            <label style={{ background: c }}>
              <input
                type="color"
                value={c}
                onChange={(e) => onChange(colors.map((x, j) => (j === i ? e.target.value.toUpperCase() : x)))}
                aria-label={`Couleur ${i + 1}`}
              />
            </label>
            <button type="button" onClick={() => onChange(colors.filter((_, j) => j !== i))} aria-label={`Retirer la couleur ${i + 1}`}>
              ×
            </button>
          </div>
        ))}
        {colors.length < max && (
          <button type="button" className="s-palette-add" onClick={() => onChange([...colors, '#C9A46A'])}>
            + Couleur
          </button>
        )}
      </div>
      <small className="s-picker-hint">Choisissez une palette puis ajustez chaque couleur en la touchant ({max} maximum).</small>
    </div>
  );
}
