/** Passage d'une section nuit à la suivante : une vague bordée de rubans d'or (`light` : vers une section claire) */
export default function GoldWave({ light = false }: { light?: boolean }) {
  return (
    <svg className={`s-wave ${light ? 'is-light' : ''}`} viewBox="0 0 1440 140" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <linearGradient id="s-wave-gold" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#a87426" />
          <stop offset="0.22" stopColor="#f6dfa0" />
          <stop offset="0.45" stopColor="#c08a35" />
          <stop offset="0.7" stopColor="#fbeab8" />
          <stop offset="1" stopColor="#a87426" />
        </linearGradient>
      </defs>
      <path className="s-wave-dark" d="M0 62 C 240 140 470 128 720 82 S 1190 8 1440 66 V 141 H 0 Z" />
      <path className="s-wave-ribbon" d="M0 62 C 240 140 470 128 720 82 S 1190 8 1440 66 C 1190 24 960 50 720 90 S 230 134 0 62 Z" />
      <path className="s-wave-line" d="M0 62 C 240 140 470 128 720 82 S 1190 8 1440 66" />
      <path className="s-wave-line is-thin" d="M0 88 C 220 122 500 100 720 66 S 1200 2 1440 38" />
    </svg>
  );
}
