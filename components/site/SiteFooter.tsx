import Link from 'next/link';
import { SITE, whatsappLink } from '@/lib/site';

export default function SiteFooter() {
  return (
    <footer className="s-footer">
      <div className="s-wrap s-footer-grid">
        <div>
          <div className="s-logo">Blessed Invite</div>
          <p>{SITE.tagline}. Mariages, anniversaires, baptêmes, réussites et tous vos moments bénis.</p>
        </div>
        <div>
          <h4>Découvrir</h4>
          <Link href="/modeles">Modèles</Link>
          <Link href="/offres">Offres & tarifs</Link>
          <Link href="/#comment-ca-marche">Comment ça marche</Link>
          <Link href="/offres#faq">Questions fréquentes</Link>
        </div>
        <div>
          <h4>Contact</h4>
          <a href={whatsappLink('Bonjour Blessed Invite !')} target="_blank" rel="noreferrer">
            WhatsApp : {SITE.phoneDisplay}
          </a>
          <a href={`mailto:${SITE.email}`}>{SITE.email}</a>
          <span>{SITE.city}</span>
        </div>
        <div>
          <h4>Suivez-nous</h4>
          <a href={SITE.socials.facebook} target="_blank" rel="noreferrer">
            Facebook
          </a>
          <a href={SITE.socials.instagram} target="_blank" rel="noreferrer">
            Instagram
          </a>
          <a href={SITE.socials.tiktok} target="_blank" rel="noreferrer">
            TikTok
          </a>
        </div>
      </div>
      <div className="s-footer-word" aria-hidden="true">
        Blessed Invite
      </div>
      <div className="s-wrap s-footer-bottom">© {new Date().getFullYear()} Blessed Invite · Tous droits réservés</div>
    </footer>
  );
}
