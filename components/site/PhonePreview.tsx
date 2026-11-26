import './phone.css';

/**
 * Affiche une vraie invitation dans un téléphone au format iPhone 17 Pro Max
 * (écran 440 × 956 points, Dynamic Island, cadre métal et boutons latéraux).
 * La largeur passe par la variable CSS --w : le CSS peut la réduire sur petit écran (voir site.css).
 * `live` : l'invitation est utilisable (défilement, enveloppe), pour l'aperçu de l'éditeur.
 */
export const SCREEN_W = 440;
export const SCREEN_H = 956;

export default function PhonePreview({ src, width = 260, title, live = false }: { src: string; width?: number; title: string; live?: boolean }) {
  return (
    <div className={`s-phone ${live ? 'is-live' : ''}`} style={{ ['--w' as string]: width }}>
      <span className="s-phone-btn s-phone-btn-action" aria-hidden="true" />
      <span className="s-phone-btn s-phone-btn-vol1" aria-hidden="true" />
      <span className="s-phone-btn s-phone-btn-vol2" aria-hidden="true" />
      <span className="s-phone-btn s-phone-btn-power" aria-hidden="true" />
      <span className="s-phone-btn s-phone-btn-camera" aria-hidden="true" />
      <div className="s-phone-screen">
        <iframe src={src} title={title} loading="lazy" tabIndex={live ? 0 : -1} scrolling={live ? 'auto' : 'no'} />
        <span className="s-phone-island" aria-hidden="true" />
      </div>
    </div>
  );
}
