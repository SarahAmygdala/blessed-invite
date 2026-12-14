import './watermark.css';

/**
 * Filigrane « Blessed Invite » posé sur tout aperçu : démo, modèle, brouillon, commande pas encore payée.
 * Texte foncé à contour clair : visible sur les modèles clairs comme sur les sombres.
 * Couche fixe par-dessus toute la page, transparente aux clics : l'aperçu reste utilisable.
 */
const tile = (label: string) =>
  encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="320" height="220" viewBox="0 0 320 220">` +
    `<g transform="rotate(-28 160 110)" text-anchor="middle" fill="#3b2f1c" stroke="#ffffff" stroke-opacity="0.16">` +
    `<text x="160" y="104" font-family="Georgia, serif" font-size="26" letter-spacing="3" fill-opacity="0.13" stroke-width="1.1">BLESSED INVITE</text>` +
    `<text x="160" y="130" font-family="Arial, sans-serif" font-size="11" letter-spacing="5" fill-opacity="0.13" stroke-width="0.6">${label}</text>` +
    `</g></svg>`,
);

export default function Watermark({ label = 'APERÇU' }: { label?: string }) {
  return <div className="bi-watermark" aria-hidden="true" style={{ backgroundImage: `url("data:image/svg+xml,${tile(label)}")` }} />;
}
