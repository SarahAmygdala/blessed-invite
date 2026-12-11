import type { Metadata, Viewport } from 'next';
import { Suspense } from 'react';
import './globals.css';
import './large-screens.css';
import { FeedbackProvider } from '@/components/ui/feedback';
import NavigationProgress from '@/components/ui/NavigationProgress';

export const metadata: Metadata = {
  title: 'Blessed Invite — Invitations digitales',
  description: 'Invitations digitales pour mariages, anniversaires, baptêmes et réussites, avec RSVP et billet QR code.',
};

export const viewport: Viewport = { width: 'device-width', initialScale: 1, themeColor: '#F6F1E7' };

// Polices chargées depuis Google Fonts. Pour un nouveau modèle, ajouter sa police ici
// et l'utiliser via une variable CSS (voir globals.css).
// Marque : Cinzel (titres, logo) + Jost (texte). Modèles d'invitation : Cormorant Garamond, Great Vibes, Montserrat,
// pour « Pétales » : Bodoni Moda (titres, dates), Pinyon Script (prénoms), EB Garamond (texte),
// pour « Hortensia » : Alex Brush (prénoms, titres), Marcellus (capitales, dates), Cormorant Garamond (texte),
// pour « Bohème » : Monsieur La Doulaise (prénoms, titres), Cinzel (capitales, dates), Montserrat (texte),
// pour « Printemps » : Parisienne (prénoms, titres), Italiana (dates, chiffres), Lora (texte), Josefin Sans (capitales),
// pour « Royal » : Cinzel Decorative (prénoms, monogramme), Great Vibes (titres), Cinzel (capitales), Cormorant Garamond (texte),
// pour « Prestige » : Playfair Display (âge, prénom, titres), Poppins (texte, capitales),
// pour « Amalfi » : Fraunces (prénom, titres, chiffres), Nunito (texte),
// pour « Éclat » : DM Serif Display (prénom, titres), Manrope (texte).
const FONTS_URL =
  'https://fonts.googleapis.com/css2?family=Cinzel:wght@400..700&family=Jost:wght@300..600&family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400&family=Great+Vibes&family=Montserrat:wght@300;400;500;600&family=Bodoni+Moda:ital,opsz,wght@0,6..96,400..600;1,6..96,400&family=Pinyon+Script&family=EB+Garamond:ital,wght@0,400;0,500;1,400&family=Alex+Brush&family=Marcellus&family=Monsieur+La+Doulaise&family=Parisienne&family=Italiana&family=Lora:ital,wght@0,400..600;1,400..500&family=Josefin+Sans:wght@300..600&family=Cinzel+Decorative:wght@400;700&family=Playfair+Display:ital,wght@0,400..900;1,400..700&family=Poppins:wght@300;400;500;600&family=Fraunces:ital,opsz,wght@0,9..144,300..800;1,9..144,300..700&family=Nunito:wght@300..700&family=DM+Serif+Display:ital@0;1&family=Manrope:wght@400..800&family=Imperial+Script&family=Libre+Caslon+Display&family=Libre+Caslon+Text:ital,wght@0,400;0,700;1,400&display=swap';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link rel="stylesheet" href={FONTS_URL} />
      </head>
      <body>
        <FeedbackProvider>
          <Suspense fallback={null}>
            <NavigationProgress />
          </Suspense>
          {children}
        </FeedbackProvider>
      </body>
    </html>
  );
}
