import type { Metadata, Viewport } from 'next';
import { Suspense } from 'react';
import './globals.css';
import './large-screens.css';
import { FeedbackProvider } from '@/components/ui/feedback';
import NavigationProgress from '@/components/ui/NavigationProgress';
import { SITE } from '@/lib/site';
import { SITE_FONTS_URL } from '@/lib/fonts';

const DESCRIPTION =
  'Invitations digitales animées pour mariages, fiançailles, anniversaires et baptêmes à Madagascar : enveloppe qui s’ouvre, musique, confirmation de présence et billet QR code, partagées sur WhatsApp.';

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: 'Blessed Invite — Invitations digitales animées', template: '%s' },
  description: DESCRIPTION,
  // Aperçu quand on partage un lien du site (WhatsApp, Facebook…) ; les pages peuvent le remplacer
  openGraph: {
    type: 'website',
    siteName: SITE.name,
    locale: 'fr_FR',
    title: 'Blessed Invite — Invitations digitales animées',
    description: DESCRIPTION,
    images: [{ url: '/og/accueil.jpg', width: 1200, height: 630, alt: 'Modèles d’invitations digitales Blessed Invite' }],
  },
  twitter: { card: 'summary_large_image' },
  // Ajout à l'écran d'accueil de l'iPhone : s'ouvre en plein écran, comme une appli
  appleWebApp: { capable: true, title: SITE.name, statusBarStyle: 'default' },
};

export const viewport: Viewport = { width: 'device-width', initialScale: 1, themeColor: '#F6F1E7' };


export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link rel="stylesheet" href={SITE_FONTS_URL} />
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
