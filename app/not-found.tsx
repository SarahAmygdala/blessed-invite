import Link from 'next/link';
import { whatsappLink } from '@/lib/site';

/** Page affichée pour un lien inconnu (invitation, billet, espace client supprimés ou mal copiés). */
export default function NotFound() {
  return (
    <main
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '2rem 1.2rem',
        background: 'radial-gradient(ellipse at 15% 0%, rgba(201,164,106,.18), transparent 55%), #0e0c0b',
        color: '#f6f0e7',
        fontFamily: 'var(--font-body), system-ui, sans-serif',
        textAlign: 'center',
      }}
    >
      <div style={{ maxWidth: 440 }}>
        <p style={{ fontFamily: 'var(--font-display), serif', letterSpacing: '.22em', fontSize: '.8rem', color: '#e8d5b5', margin: 0 }}>BLESSED INVITE</p>
        <h1 style={{ fontFamily: 'var(--font-display), serif', fontWeight: 500, fontSize: '1.9rem', margin: '1.2rem 0 .8rem' }}>Lien introuvable</h1>
        <p style={{ color: 'rgba(246,240,231,.72)', lineHeight: 1.6, margin: '0 0 1.8rem' }}>
          Ce lien n’existe pas ou n’est plus valable. Vérifiez qu’il a été copié en entier, ou demandez un nouveau lien.
        </p>
        <div style={{ display: 'flex', gap: '.7rem', justifyContent: 'center', flexWrap: 'wrap' }}>
          <a
            href={whatsappLink('Bonjour, mon lien Blessed Invite ne fonctionne pas.')}
            target="_blank"
            rel="noreferrer"
            style={{ padding: '.85rem 1.4rem', borderRadius: 999, background: '#25d366', color: '#fff', textDecoration: 'none', fontSize: '.9rem', fontWeight: 500 }}
          >
            Nous écrire sur WhatsApp
          </a>
          <Link href="/" style={{ padding: '.85rem 1.4rem', borderRadius: 999, border: '1px solid rgba(232,213,181,.4)', color: '#f6f0e7', textDecoration: 'none', fontSize: '.9rem' }}>
            Accueil
          </Link>
        </div>
      </div>
    </main>
  );
}
