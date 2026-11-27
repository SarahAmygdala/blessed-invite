'use client';
import Reveal from './Reveal';
import FocusImg from './FocusImg';
import { useInviteText } from './InviteLang';

/**
 * Section tenue : texte, palette de couleurs choisie par le client, et jusqu'à 2 photos d'inspiration
 * (ex. une robe et un costume) dans des cadres en arche.
 */
export default function DressCode({ text, colors, photos, focus = {} }: { text: string; colors: string[]; photos?: string[]; focus?: Record<string, string> }) {
  const { t } = useInviteText();
  const pics = (photos ?? []).slice(0, 2);
  return (
    <div className="dresscode">
      {text && (
        <Reveal>
          <p className="intro">{text}</p>
        </Reveal>
      )}

      {colors.length > 0 && (
        <Reveal delay={100}>
          <p className="dresscode-label">{t.palette}</p>
          <div className="swatches">
            {colors.map((col, i) => (
              <span key={col + i} className="swatch" style={{ background: col, animationDelay: `${i * 120}ms` }} title={col} />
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
