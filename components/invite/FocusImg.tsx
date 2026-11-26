'use client';
import { useCallback, useEffect, useRef, useState } from 'react';

/** "48% 22%" → [0.48, 0.22] ; null si absent ou invalide */
export function focusPoint(v?: string): [number, number] | null {
  const m = v ? /^(\d{1,3})% (\d{1,3})%$/.exec(v) : null;
  return m ? [Math.min(100, +m[1]) / 100, Math.min(100, +m[2]) / 100] : null;
}

/**
 * Image recadrée (object-fit: cover, défini dans la feuille de style) qui garde le point choisi par le client (la tête) bien visible.
 *
 * object-position en % ne « centre » pas un point : sur une photo verticale affichée en grand écran,
 * un point à 25 % de la hauteur se retrouve presque au bord haut et la tête est coupée.
 * Ici on calcule le décalage exact pour placer ce point à `anchor` de la zone (milieu par défaut),
 * sans jamais laisser de bord vide.
 */
export default function FocusImg({
  src,
  focus,
  anchor = [0.5, 0.5],
  fallback = '50% 30%',
  className,
  alt = '',
  ...rest
}: {
  src: string;
  focus?: string;
  /** Où placer le point dans la zone visible : [x, y] de 0 à 1 */
  anchor?: [number, number];
  /** Position utilisée sans cadrage enregistré */
  fallback?: string;
  className?: string;
  alt?: string;
} & Omit<React.ImgHTMLAttributes<HTMLImageElement>, 'src' | 'className' | 'alt'>) {
  const ref = useRef<HTMLImageElement>(null);
  const pt = focusPoint(focus);
  const [pos, setPos] = useState<string>(focus ?? fallback);

  const compute = useCallback(() => {
    const img = ref.current;
    if (!img || !img.naturalWidth) return;
    // Photo affichée entière (object-fit: contain, ex. accueil en grand écran) : rien à recadrer
    if (getComputedStyle(img).objectFit !== 'cover') return setPos('50% 50%');
    if (!pt) return setPos(fallback);
    const cw = img.clientWidth,
      ch = img.clientHeight;
    const iw = img.naturalWidth,
      ih = img.naturalHeight;
    if (!cw || !ch) return;
    const s = Math.max(cw / iw, ch / ih);
    const dw = iw * s,
      dh = ih * s;
    const clamp = (v: number, min: number) => Math.min(0, Math.max(min, v));
    const x = clamp(cw * anchor[0] - pt[0] * dw, cw - dw);
    const y = clamp(ch * anchor[1] - pt[1] * dh, ch - dh);
    setPos(`${Math.round(x)}px ${Math.round(y)}px`);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focus, fallback, anchor[0], anchor[1]]);

  useEffect(() => {
    const img = ref.current;
    if (!img) return;
    if (img.complete) compute();
    const ro = new ResizeObserver(compute);
    ro.observe(img);
    return () => ro.disconnect();
  }, [compute]);

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      ref={ref}
      src={src}
      alt={alt}
      className={className}
      onLoad={compute}
      {...rest}
      style={{ ...(rest.style ?? {}), objectPosition: pos }}
    />
  );
}
