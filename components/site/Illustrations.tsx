/**
 * Illustrations au trait (line art) de la marque. Couleur = currentColor.
 * Chaque trait a pathLength=1 : la classe .draw les "dessine" à l'apparition (voir site.css).
 */
type P = { className?: string; size?: number };

const svg = (size: number, className: string | undefined, children: React.ReactNode, vb = '0 0 120 120') => (
  <svg viewBox={vb} width={size} height={size} className={`illu draw ${className ?? ''}`} fill="none" stroke="currentColor" strokeWidth={1.4} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {children}
  </svg>
);

export const Rings = ({ className, size = 96 }: P) =>
  svg(
    size,
    className,
    <>
      <circle cx="48" cy="70" r="26" pathLength={1} />
      <circle cx="74" cy="70" r="26" pathLength={1} />
      <path d="M74 44 l-7 -12 h14 z" pathLength={1} />
      <path d="M67 32 l7 -8 l7 8" pathLength={1} />
    </>,
  );

export const Cake = ({ className, size = 96 }: P) =>
  svg(
    size,
    className,
    <>
      <path d="M24 98 h72 M30 98 V72 h60 v26 M38 72 V54 h44 v18" pathLength={1} />
      <path d="M30 82 c8 6 12 -6 20 0 s12 -6 20 0 s12 -6 20 0" pathLength={1} />
      <path d="M38 62 c7 5 10 -5 15 0 s10 -5 15 0 s10 -5 14 0" pathLength={1} />
      <path d="M60 54 V40 M60 40 c-5 -6 0 -12 0 -16 c0 4 5 10 0 16" pathLength={1} />
      <path d="M46 54 V44 M74 54 V44" pathLength={1} />
    </>,
  );

export const Dove = ({ className, size = 96 }: P) =>
  svg(
    size,
    className,
    <>
      <path d="M20 66 c16 -2 26 4 34 14 c10 -14 26 -20 46 -16 c-10 4 -16 10 -18 18 c-6 16 -26 22 -42 16 c-8 -3 -14 -8 -20 -14 l-12 2 l6 -8" pathLength={1} />
      <path d="M54 80 c-2 -18 4 -36 20 -48 c-2 14 0 24 6 32" pathLength={1} />
      <path d="M86 70 c6 -6 14 -8 20 -6" pathLength={1} />
      <path d="M40 92 c6 4 14 6 22 4 M62 96 c4 4 4 8 2 12 M52 96 c0 6 -2 10 -6 12" pathLength={1} />
    </>,
  );

export const Cap = ({ className, size = 96 }: P) =>
  svg(
    size,
    className,
    <>
      <path d="M12 52 L60 32 L108 52 L60 72 Z" pathLength={1} />
      <path d="M32 61 V82 c8 8 20 12 28 12 s20 -4 28 -12 V61" pathLength={1} />
      <path d="M100 55 V82 M100 82 l-5 12 h10 z" pathLength={1} />
    </>,
  );

export const Bouquet = ({ className, size = 96 }: P) =>
  svg(
    size,
    className,
    <>
      <circle cx="60" cy="34" r="10" pathLength={1} />
      <circle cx="40" cy="44" r="9" pathLength={1} />
      <circle cx="80" cy="44" r="9" pathLength={1} />
      <path d="M60 44 L60 104 M40 53 L56 100 M80 53 L64 100" pathLength={1} />
      <path d="M48 76 c-10 -2 -16 -10 -16 -18 c8 0 14 6 16 18 M72 76 c10 -2 16 -10 16 -18 c-8 0 -14 6 -16 18" pathLength={1} />
      <path d="M50 88 c6 4 14 4 20 0" pathLength={1} />
    </>,
  );

export const Champagne = ({ className, size = 96 }: P) =>
  svg(
    size,
    className,
    <>
      <path d="M38 24 h20 l-2 30 c-1 8 -6 12 -8 12 s-7 -4 -8 -12 z M48 66 V96 M38 98 h20" pathLength={1} />
      <path d="M68 30 h20 l-2 30 c-1 8 -6 12 -8 12 s-7 -4 -8 -12 z M78 72 V98 M68 100 h20" pathLength={1} transform="rotate(14 78 60)" />
      <path d="M60 14 v-6 M50 16 l-4 -5 M70 16 l4 -5" pathLength={1} />
      <circle cx="46" cy="44" r="1.5" pathLength={1} />
      <circle cx="51" cy="36" r="1.2" pathLength={1} />
    </>,
  );

export const Envelope = ({ className, size = 96 }: P) =>
  svg(
    size,
    className,
    <>
      <path d="M16 40 h88 v56 h-88 z" pathLength={1} />
      <path d="M16 40 l44 32 l44 -32" pathLength={1} />
      <circle cx="60" cy="72" r="9" pathLength={1} />
      <path d="M56 72 l3 3 l5 -6" pathLength={1} />
      <path d="M40 28 c6 -10 14 -12 20 -6 c6 -6 14 -4 20 6" pathLength={1} />
    </>,
  );

/** Branche florale décorative pour les coins de sections */
export const FloralBranch = ({ className, size = 220 }: P) =>
  svg(
    size,
    className,
    <>
      <path d="M10 190 C60 150 100 120 150 40" pathLength={1} />
      <path d="M40 166 c-14 -18 -12 -34 2 -42 c6 16 6 30 -2 42" pathLength={1} />
      <path d="M62 148 c18 -6 30 -2 34 12 c-16 4 -28 2 -34 -12" pathLength={1} />
      <path d="M78 128 c-12 -20 -8 -36 8 -42 c4 18 2 32 -8 42" pathLength={1} />
      <path d="M100 104 c18 -4 30 2 32 16 c-16 2 -28 -4 -32 -16" pathLength={1} />
      <path d="M118 80 c-8 -20 -2 -34 14 -38 c0 18 -4 30 -14 38" pathLength={1} />
      <circle cx="150" cy="38" r="8" pathLength={1} />
      <circle cx="150" cy="38" r="3" pathLength={1} />
      <circle cx="170" cy="60" r="5" pathLength={1} />
      <circle cx="128" cy="22" r="4" pathLength={1} />
    </>,
    '0 0 200 200',
  );

export const EVENT_ILLUSTRATIONS = {
  mariage: Rings,
  anniversaire: Cake,
  bapteme: Dove,
  reussite: Cap,
  fiancailles: Bouquet,
  autre: Champagne,
} as const;
