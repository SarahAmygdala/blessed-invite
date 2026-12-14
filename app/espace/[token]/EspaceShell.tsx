'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { startNavigationProgress } from '@/components/ui/navigation';

const ICONS: Record<string, React.ReactNode> = {
  home: (
    <>
      <rect x="3" y="3" width="7" height="9" rx="1.5" />
      <rect x="14" y="3" width="7" height="5" rx="1.5" />
      <rect x="14" y="12" width="7" height="9" rx="1.5" />
      <rect x="3" y="16" width="7" height="5" rx="1.5" />
    </>
  ),
  invitation: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m3 7 9 6 9-6" />
    </>
  ),
  guests: (
    <>
      <circle cx="9" cy="8" r="3.5" />
      <path d="M2.5 20c.8-3.6 3.4-5.5 6.5-5.5s5.7 1.9 6.5 5.5" />
      <circle cx="17.5" cy="9" r="2.5" />
      <path d="M16.5 14.6c2.6.2 4.3 1.9 5 4.9" />
    </>
  ),
  tables: (
    <>
      <circle cx="12" cy="12" r="4" />
      <circle cx="12" cy="3.5" r="1.5" />
      <circle cx="12" cy="20.5" r="1.5" />
      <circle cx="3.5" cy="12" r="1.5" />
      <circle cx="20.5" cy="12" r="1.5" />
    </>
  ),
  dayj: (
    <>
      <rect x="3" y="3" width="7" height="7" rx="1" />
      <rect x="14" y="3" width="7" height="7" rx="1" />
      <rect x="3" y="14" width="7" height="7" rx="1" />
      <path d="M14 14h3v3h-3zM20 14v.01M14 20h.01M17 20h4v-3" />
    </>
  ),
  eye: (
    <>
      <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" />
      <circle cx="12" cy="12" r="3" />
    </>
  ),
  help: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6V14M12 17.5v.01" />
    </>
  ),
  logout: (
    <>
      <path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3" />
      <path d="M10 17l-5-5 5-5M5 12h11" />
    </>
  ),
};

function Icon({ name, size = 20 }: { name: string; size?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {ICONS[name]}
    </svg>
  );
}

interface Props {
  children: React.ReactNode;
  token: string;
  title: string;
  /** Type d'événement : donne sa couleur à tout l'espace */
  eventType?: string;
  subtitle: string;
  date: string;
  days: number;
  invitationPath: string;
  helpLink: string;
  features: { guests: boolean; tables: boolean; dayJ: boolean };
  draft: boolean;
  /** Réponses modifiées non vues (pastille sur « Invités ») */
  changes?: number;
  /** Compte connecté (absent en démo) ; otherEvents : nombre d'autres événements du compte */
  account?: { name: string; email: string; otherEvents: number };
  /** Ouvert par l'admin (aperçu) */
  viaAdmin?: boolean;
  /** Le client a déjà créé son compte (sinon il créera son mot de passe à la première ouverture) */
  hasAccount?: boolean;
}

/** Cadre de l'espace client : barre latérale sur ordinateur, onglets en bas sur téléphone. */
export default function EspaceShell({ children, token, title, eventType, subtitle, date, days, invitationPath, helpLink, features, draft, changes = 0, account, viaAdmin, hasAccount }: Props) {
  const pathname = usePathname();
  const router = useRouter();

  /** Déconnecte l'admin de ce navigateur puis recharge : l'écran du client s'affiche (création du mot de passe ou connexion) */
  async function leaveAdmin() {
    startNavigationProgress();
    await fetch('/api/admin/logout', { method: 'POST' }).catch(() => null);
    router.refresh();
  }

  async function logout() {
    startNavigationProgress();
    await fetch('/api/compte/deconnexion', { method: 'POST' }).catch(() => null);
    router.push('/connexion');
    router.refresh();
  }
  const base = `/espace/${token}`;
  const items = [
    { href: base, label: 'Tableau de bord', hint: 'Où vous en êtes, quoi faire ensuite', short: 'Accueil', icon: 'home', show: true },
    { href: `${base}/invitation`, label: 'Mon invitation', hint: 'Textes, photos, musique', short: 'Invitation', icon: 'invitation', show: true },
    { href: `${base}/invites`, label: 'Invités', hint: 'Ajouter, envoyer, suivre les réponses', short: 'Invités', icon: 'guests', show: features.guests },
    { href: `${base}/tables`, label: 'Plan de table', hint: 'Placer chacun à sa table', short: 'Tables', icon: 'tables', show: features.tables },
    { href: `${base}/jour-j`, label: 'Jour J', hint: 'Scanner les billets à l’entrée', short: 'Jour J', icon: 'dayj', show: features.dayJ },
  ].filter((i) => i.show);
  const active = (href: string) => (href === base ? pathname === base : pathname.startsWith(href));

  return (
    <div className="cs" data-event={eventType}>
      <aside className="cs-side">
        <span className="cs-brand">Blessed Invite</span>
        {account && (
          <Link href="/espace" className="cs-events-link">
            <span aria-hidden="true">←</span> Mes événements{account.otherEvents > 0 ? ` (${account.otherEvents + 1})` : ''}
          </Link>
        )}
        <div className="cs-side-event">
          <p className="cs-event-type">{subtitle}</p>
          <h1>{title}</h1>
          <p className="cs-side-date">{date}</p>
          {days > 0 && (
            <div className="cs-countdown">
              <strong>{days}</strong>
              <span>jour{days > 1 ? 's' : ''} avant le grand jour</span>
            </div>
          )}
          {days === 0 && <div className="cs-countdown is-today">C’est aujourd’hui ✨</div>}
        </div>
        <nav className="cs-side-nav" aria-label="Menu de mon espace">
          {items.map((i) => (
            <Link key={i.href} href={i.href} className={active(i.href) ? 'is-active' : ''} aria-current={active(i.href) ? 'page' : undefined}>
              <Icon name={i.icon} />
              <span className="cs-nav-text">
                {i.label}
                <small>{i.hint}</small>
              </span>
              {i.icon === 'guests' && changes > 0 && (
                <b className="cs-nav-badge" title={`${changes} réponse(s) modifiée(s)`}>
                  {changes}
                </b>
              )}
            </Link>
          ))}
        </nav>
        <div className="cs-side-foot">
          <a href={invitationPath} target="_blank" rel="noreferrer">
            <Icon name="eye" />
            <span>Voir mon invitation</span>
          </a>
          <a href={helpLink} target="_blank" rel="noreferrer">
            <Icon name="help" />
            <span>Aide sur WhatsApp</span>
          </a>
          {account && !viaAdmin && (
            <div className="cs-account">
              <span className="cs-account-avatar" aria-hidden="true">
                {(account.name || account.email).trim().charAt(0).toUpperCase()}
              </span>
              <Link href="/compte" className="cs-account-who" title="Mon profil : nom, mot de passe">
                <strong>{account.name}</strong>
                <small>Mon profil · {account.email}</small>
              </Link>
              <button type="button" onClick={logout} aria-label="Se déconnecter" title="Se déconnecter">
                <Icon name="logout" />
              </button>
            </div>
          )}
        </div>
      </aside>

      <div className="cs-body">
        {/* En-tête compact (téléphone) */}
        <header className="cs-mhead">
          <div className="cs-mhead-top">
            {account ? (
              <Link href="/espace" className="cs-mhead-back" aria-label="Mes événements">
                ← Mes événements
              </Link>
            ) : (
              <span className="cs-brand">Blessed Invite</span>
            )}
            {account && !viaAdmin && (
              <Link href="/compte" className="cs-mhead-logout">
                Mon profil
              </Link>
            )}
          </div>
          <div className="cs-mhead-row">
            <div>
              <h1>{title}</h1>
              <p>{date}</p>
            </div>
            {days > 0 && <span className="cs-days">J-{days}</span>}
          </div>
        </header>

        {viaAdmin && (
          <div className="cs-banner cs-banner-admin">
            <p>
              <strong>Vue administrateur.</strong> Vous êtes connecté à l’admin dans ce navigateur : vous entrez donc dans l’espace de ce client sans son mot de passe. Le client, lui,{' '}
              {hasAccount ? 'doit se connecter avec son e-mail et son mot de passe.' : 'devra créer son mot de passe à la première ouverture du lien.'}
            </p>
            <p className="cs-banner-hint">Pour voir exactement ce que voit le client, ouvrez ce lien dans une fenêtre de navigation privée, ou quittez la vue admin.</p>
            <button type="button" onClick={leaveAdmin}>
              Quitter la vue admin et voir l’écran du client
            </button>
          </div>
        )}
        {draft && (
          <p className="cs-banner">
            Votre invitation est en cours de finalisation. Vous pouvez déjà préparer vos invités et vérifier vos informations ; nous vous prévenons dès qu’elle est prête à être envoyée.
          </p>
        )}
        <main className="cs-main">{children}</main>
      </div>

      {/* Onglets (téléphone) */}
      <nav className="cs-tabbar" aria-label="Menu de mon espace">
        {items.map((i) => (
          <Link key={i.href} href={i.href} className={active(i.href) ? 'is-active' : ''} aria-current={active(i.href) ? 'page' : undefined}>
            <Icon name={i.icon} size={22} />
            <span>{i.short}</span>
            {i.icon === 'guests' && changes > 0 && (
              <b className="cs-tab-badge" aria-label={`${changes} réponse(s) modifiée(s)`}>
                {changes}
              </b>
            )}
          </Link>
        ))}
      </nav>
    </div>
  );
}
