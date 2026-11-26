'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';

const NAV = [
  { href: '/modeles', label: 'Modèles' },
  { href: '/offres', label: 'Offres' },
  { href: '/#comment-ca-marche', label: 'Comment ça marche' },
  { href: '/#faq', label: 'FAQ' },
];

export default function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <header className="s-header">
      <div className="s-wrap s-header-inner">
        <Link href="/" className="s-logo" onClick={() => setOpen(false)}>
          Blessed Invite
        </Link>
        <button className="s-burger" aria-label="Menu" aria-expanded={open} onClick={() => setOpen(!open)}>
          <span />
          <span />
          <span />
        </button>
        <nav className={`s-nav ${open ? 'is-open' : ''}`}>
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} className={pathname === n.href ? 'is-active' : ''} onClick={() => setOpen(false)}>
              {n.label}
            </Link>
          ))}
          {/* Compte client : mène à « Mes événements » (ou à la connexion) */}
          <Link href="/espace" className={pathname.startsWith('/espace') || pathname === '/connexion' ? 'is-active' : ''} onClick={() => setOpen(false)}>
            Mon espace
          </Link>
          <Link href="/commander" className="s-btn s-btn-gold s-btn-sm" onClick={() => setOpen(false)}>
            Commander
          </Link>
        </nav>
      </div>
    </header>
  );
}
