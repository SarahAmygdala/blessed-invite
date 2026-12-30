/**
 * Polices Google. Celles du site sont chargées partout (app/layout.tsx) ;
 * celles d'un modèle ne le sont que sur ses invitations (components/invite/TemplateFonts.tsx).
 * Nouveau modèle : ajouter ici ses polices, sinon le texte s'affiche dans une police de secours.
 */
const css2 = (families: string[]) => `https://fonts.googleapis.com/css2?${families.map((f) => `family=${f}`).join('&')}&display=swap`;

export const SITE_FONTS_URL = css2([
  'Cinzel:wght@400..700',
  'Jost:wght@300..600',
  'Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400',
  'Great+Vibes',
  'Montserrat:wght@300;400;500;600',
  'MonteCarlo',
]);

const TEMPLATE_FONTS: Record<string, string[]> = {
  amalfi: ['Fraunces:ital,opsz,wght@0,9..144,300..800;1,9..144,300..700', 'Nunito:wght@300..700'],
  boheme: ['Monsieur+La+Doulaise'],
  chocolat: ['Cinzel+Decorative:wght@400;700'],
  eclat: ['DM+Serif+Display:ital@0;1', 'Manrope:wght@400..800'],
  elegance: ['Bodoni+Moda:ital,opsz,wght@0,6..96,400..600;1,6..96,400', 'Pinyon+Script', 'EB+Garamond:ital,wght@0,400;0,500;1,400'],
  hortensia: ['Bodoni+Moda:ital,opsz,wght@0,6..96,400..600;1,6..96,400', 'Alex+Brush', 'Marcellus'],
  ivoire: ['Corinthia:wght@400;700', 'Gloock', 'Tenor+Sans', 'Newsreader:ital,opsz,wght@0,6..72,300..500;1,6..72,300..500'],
  lanterne: ['Della+Respira', 'Ballet', 'Spectral:ital,wght@0,300;0,400;0,500;1,300;1,400', 'Aboreto'],
  minuit: ['Imperial+Script', 'Libre+Caslon+Display', 'Libre+Caslon+Text:ital,wght@0,400;0,700;1,400'],
  onyx: ['Cinzel+Decorative:wght@400;700'],
  prestige: ['Playfair+Display:ital,wght@0,400..900;1,400..700', 'Poppins:wght@300;400;500;600'],
  printemps: ['Bodoni+Moda:ital,opsz,wght@0,6..96,400..600;1,6..96,400', 'Parisienne', 'Italiana', 'Lora:ital,wght@0,400..600;1,400..500', 'Josefin+Sans:wght@300..600'],
  royal: ['Cinzel+Decorative:wght@400;700'],
  sylve: ['Bellefair'],
  velours: ['Gilda+Display', 'Mrs+Saint+Delafield', 'Cormorant+Infant:ital,wght@0,400;0,500;0,600;1,400;1,500'],
};

/** Feuille de polices d'un modèle, ou null s'il n'utilise que celles du site */
export function templateFontsUrl(template: string): string | null {
  const f = TEMPLATE_FONTS[template];
  return f?.length ? css2(f) : null;
}
