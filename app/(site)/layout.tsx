import SiteHeader from '@/components/site/SiteHeader';
import SiteFooter from '@/components/site/SiteFooter';
import WhatsAppFab from '@/components/site/WhatsAppFab';
import './site.css';

/** Mise en page du site commercial (accueil, modèles, offres, commande). */
export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="site">
      <SiteHeader />
      {children}
      <SiteFooter />
      <WhatsAppFab />
    </div>
  );
}
