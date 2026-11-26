import './falling-petals.css';

/** Générateur pseudo-aléatoire déterministe : même rendu côté serveur et navigateur (pas d'erreur d'hydratation) */
function seeded(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Fond de pétales qui tombent (remplace l'ancienne image fixe de pétales) :
 *  - de grands pétales très flous et translucides, comme au premier plan d'une photo (lents) ;
 *  - de petits pétales nets, plus loin, qui tournoient (plus rapides).
 * Couche décorative placée derrière le contenu, sans effet sur les clics ni la lecture.
 * Masquée si l'appareil demande moins d'animations.
 */
export default function FallingPetals({
  count = 12,
  seed = 7,
  className = '',
  sprites,
  bokehRatio = 0.4,
}: {
  count?: number;
  seed?: number;
  className?: string;
  /** Images des pétales (par défaut : les 8 pétales de rose du modèle « Pétales ») */
  sprites?: string[];
  /** Part des grands pétales flous (0 à 1) */
  bokehRatio?: number;
}) {
  const imgs = sprites ?? Array.from({ length: 8 }, (_, i) => `/templates/roses/petal-${i + 1}.webp`);
  const rnd = seeded(seed);
  const petals = Array.from({ length: count }, (_, i) => {
    const bokeh = (i % 5) / 5 < bokehRatio; // ex. 2 sur 5 : grands et flous
    const fall = bokeh ? 16 + rnd() * 8 : 9 + rnd() * 6; // secondes
    return {
      i,
      bokeh,
      x: `${Math.round(rnd() * 100)}%`,
      size: bokeh ? `${Math.round(60 + rnd() * 70)}px` : `${Math.round(13 + rnd() * 20)}px`,
      fall: `${fall.toFixed(1)}s`,
      delay: `-${(rnd() * fall).toFixed(1)}s`,
      sway: `${(bokeh ? 5 : 2.6) + rnd() * 2.4}s`,
      swayX: `${Math.round((bokeh ? 30 : 20) + rnd() * 50) * (rnd() > 0.5 ? 1 : -1)}px`,
      spin: `${((bokeh ? 9 : 2.4) + rnd() * 4).toFixed(1)}s`,
      opacity: bokeh ? (0.35 + rnd() * 0.25).toFixed(2) : (0.75 + rnd() * 0.25).toFixed(2),
      blur: bokeh ? `${Math.round(6 + rnd() * 6)}px` : '0px',
      img: imgs[i % imgs.length],
    };
  });

  return (
    <span className={`fp-layer ${className}`} aria-hidden="true">
      {petals.map((p) => (
        <span
          key={p.i}
          className="fp"
          style={
            {
              '--x': p.x,
              '--fall': p.fall,
              '--delay': p.delay,
              '--o': p.opacity,
            } as React.CSSProperties
          }
        >
          <span className="fp-sway" style={{ '--sway': p.sway, '--sx': p.swayX } as React.CSSProperties}>
            <span
              className={`fp-petal ${p.bokeh ? 'is-bokeh' : ''}`}
              style={
                {
                  '--s': p.size,
                  '--spin': p.spin,
                  '--blur': p.blur,
                  backgroundImage: `url(${p.img})`,
                } as React.CSSProperties
              }
            />
          </span>
        </span>
      ))}
    </span>
  );
}
