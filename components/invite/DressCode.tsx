'use client';
import './dress-code.css';
import Reveal from './Reveal';
import FocusImg from './FocusImg';
import { useInviteText } from './InviteLang';

/** Images de tenues fournies par le site (public/tenues) : personnages détourés et nuanciers, affichés sans cadre photo */
export const isOutfit = (src: string) => src.startsWith('/tenues/');

/** Pastille de palette : la couleur choisie, en satin quand un tissu lui est associé */
export function swatchStyle(color: string, fabrics?: Record<string, string>): React.CSSProperties {
  const satin = fabrics?.[color.toUpperCase()];
  return satin ? { background: `${color} url(${satin}) 50% 50% / cover` } : { background: color };
}

/** Tenues d'inspiration : les personnages sont posés debout dans la section, le nuancier se tient à côté */
export function Outfits({ photos }: { photos: string[] }) {
  const { t } = useInviteText();
  if (!photos.length) return null;
  return (
    <div className="dc-tenues">
      {photos.map((src, i) => {
        const name = src.replace('/tenues/', '').split('-')[0];
        return (
          <Reveal key={src} delay={i * 160} className={`dc-tenue is-${name}`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={src} alt={name === 'nuancier' ? t.palette : `${t.outfit} ${i + 1}`} loading="lazy" />
          </Reveal>
        );
      })}
    </div>
  );
}

/**
 * Section tenue : texte, tenues d'inspiration, palette de couleurs choisie par le client,
 * et jusqu'à 2 photos du client (ex. une robe et un costume) dans des cadres en arche.
 */
export default function DressCode({
  text,
  colors,
  photos,
  fabrics,
  focus = {},
}: {
  text: string;
  colors: string[];
  photos?: string[];
  fabrics?: Record<string, string>;
  focus?: Record<string, string>;
}) {
  const { t } = useInviteText();
  const all = (photos ?? []).slice(0, 2);
  const outfits = all.filter(isOutfit);
  const pics = all.filter((p) => !isOutfit(p));
  return (
    <div className="dresscode">
      {text && (
        <Reveal>
          <p className="intro">{text}</p>
        </Reveal>
      )}

      <Outfits photos={outfits} />

      {colors.length > 0 && (
        <Reveal delay={100}>
          <p className="dresscode-label">{t.palette}</p>
          <div className="swatches">
            {colors.map((col, i) => (
              <span key={col + i} className="swatch" style={{ ...swatchStyle(col, fabrics), animationDelay: `${i * 120}ms` }} title={col} />
            ))}
          </div>
        </Reveal>
      )}

      {pics.length > 0 && (
        <div className={`dresscode-photos dresscode-photos-${pics.length}`}>
          {pics.map((src, i) => (
            <Reveal key={src} delay={200 + i * 150} className="dresscode-photo">
              <FocusImg src={src} alt={`${t.outfit} ${i + 1}`} focus={focus[src]} fallback="50% 50%" loading="lazy" />
            </Reveal>
          ))}
        </div>
      )}
    </div>
  );
}
