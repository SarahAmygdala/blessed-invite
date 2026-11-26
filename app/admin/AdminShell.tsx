'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { startNavigationProgress } from '@/components/ui/navigation';

const ICONS: Record<string, React.ReactNode> = {
  dashboard: (
    <>
      <rect x="3" y="3" width="7" height="9" rx="1.5" />
      <rect x="14" y="3" width="7" height="5" rx="1.5" />
      <rect x="14" y="12" width="7" height="9" rx="1.5" />
      <rect x="3" y="16" width="7" height="5" rx="1.5" />
    </>
  ),
  orders: (
    <>
      <path d="M6 3h12l1 4v13a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V7z" />
      <path d="M5 7h14M9 11h6M9 15h4" />
    </>
  ),
  events: (
    <>
      <rect x="3" y="5" width="18" height="16" rx="2" />
      <path d="M3 10h18M8 3v4M16 3v4" />
      <path d="m9 15 2 2 4-4" />
    </>
  ),
  scan: (
    <>
      <path d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3" />
      <path d="M4 12h16" />
    </>
  ),
  site: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3c2.5 2.7 3.8 5.7 3.8 9s-1.3 6.3-3.8 9c-2.5-2.7-3.8-5.7-3.8-9S9.5 5.7 12 3z" />
    </>
  ),
  logout: (
    <>
      <path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3" />
      <path d="M10 17l-5-5 5-5M5 12h11" />
    </>
  ),
};

function Icon({ name }: { name: string }) {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {ICONS[name]}
    </svg>
  );
}

/** Cadre de l'admin : barre latérale sur ordinateur, menu déroulant sur téléphone. */
export default function AdminShell({ children, newOrders, demo }: { children: React.ReactNode; newOrders: number; demo: boolean }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [pathname]);

  // La page de connexion s'affiche seule, sans menu
  if (pathname === '/admin/login') return <div className="app adm-login">{children}</div>;

  const items = [
    { href: '/admin', label: 'Tableau de bord', icon: 'dashboard', exact: true },
    { href: '/admin/commandes', label: 'Commandes', icon: 'orders', badge: newOrders },
    { href: '/admin/evenements', label: 'Événements', icon: 'events', also: '/admin/events' },
    { href: '/admin/scan', label: 'Scanner jour J', icon: 'scan' },
  ];
  const isActive = (i: (typeof items)[number]) => (i.exact ? pathname === i.href : pathname.startsWith(i.href) || (!!i.also && pathname.startsWith(i.also)));

  async function logout() {
    startNavigationProgress();
    await fetch('/api/admin/logout', { method: 'POST' });
    window.location.href = '/admin/login';
  }

  return (
    <div className="app adm">
      <aside className={`adm-side ${open ? 'is-open' : ''}`}>
        <div className="adm-side-head">
          <Link href="/admin" className="adm-brand">
            Blessed Invite
          </Link>
          <span className="adm-role">Administration</span>
        </div>
        <nav className="adm-nav" aria-label="Menu admin">
          {items.map((i) => (
            <Link key={i.href} href={i.href} className={isActive(i) ? 'is-active' : ''} aria-current={isActive(i) ? 'page' : undefined}>
              <Icon name={i.icon} />
              <span>{i.label}</span>
              {!!i.badge && <b className="adm-badge">{i.badge}</b>}
            </Link>
          ))}
        </nav>
        <div className="adm-side-foot">
          <Link href="/" target="_blank">
            <Icon name="site" />
            <span>Voir le site</span>
          </Link>
          <button type="button" onClick={logout}>
            <Icon name="logout" />
            <span>Déconnexion</span>
          </button>
          {demo && <p className="adm-demo">Mode démo · données locales</p>}
        </div>
      </aside>
      {open && <button type="button" className="adm-overlay" aria-label="Fermer le menu" onClick={() => setOpen(false)} />}

      <div className="adm-main">
        <header className="adm-topbar">
          <button type="button" className="adm-burger" aria-label="Ouvrir le menu" aria-expanded={open} onClick={() => setOpen(true)}>
            <span />
            <span />
            <span />
          </button>
          <Link href="/admin" className="adm-brand">
            Blessed Invite
          </Link>
          {newOrders > 0 && (
            <Link href="/admin/commandes" className="adm-top-badge">
              {newOrders} nouvelle{newOrders > 1 ? 's' : ''}
            </Link>
          )}
        </header>
        <div className="adm-content">{children}</div>
      </div>
    </div>
  );
}
