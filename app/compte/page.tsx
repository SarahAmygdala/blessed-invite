import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { store } from '@/lib/store';
import { currentAccount } from '@/lib/accounts';
import LogoutButton from '@/components/account/LogoutButton';
import { NameForm, PasswordForm } from '@/components/account/ProfileForms';
import { SITE, whatsappLink } from '@/lib/site';
import '../espace/events.css';
import '@/components/account/auth.css';
import './profile.css';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Mon profil — Blessed Invite', robots: { index: false, follow: false } };

const date = (iso?: string) => (iso ? new Date(iso).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }) : null);

/** Profil du compte client : nom, e-mail, mot de passe. */
export default async function ProfilePage() {
  const account = await currentAccount();
  if (!account) redirect('/connexion');
  const events = await store.listEventsByClientEmail(account.email);

  return (
    <main className="me-page">
      <header className="me-head">
        <div>
          <Link href="/espace" className="pf-back">
            ← Mes événements
          </Link>
          <h1>Mon profil</h1>
          <p className="me-sub">
            Compte créé le {date(account.createdAt)} · {events.length} événement{events.length > 1 ? 's' : ''}
          </p>
        </div>
        <div className="me-head-actions">
          <LogoutButton />
        </div>
      </header>

      <div className="pf-grid">
        <section className="pf-card">
          <h2>Informations</h2>
          <NameForm name={account.name} />
          <div className="pf-field">
            <span>Adresse e-mail</span>
            <p className="pf-readonly">{account.email}</p>
            <small>
              C’est votre identifiant : il relie votre compte à vos événements. Pour le changer,{' '}
              <a href={whatsappLink(`Bonjour ${SITE.name}, je souhaite changer l’adresse e-mail de mon compte (${account.email}).`)} target="_blank" rel="noreferrer">
                écrivez-nous sur WhatsApp
              </a>
              .
            </small>
          </div>
        </section>

        <section className="pf-card">
          <h2>Mot de passe</h2>
          <p className="pf-hint">
            {account.passwordChangedAt ? `Modifié le ${date(account.passwordChangedAt)}. ` : ''}
            Après le changement, les autres appareils connectés à votre compte sont déconnectés.
          </p>
          <PasswordForm />
        </section>
      </div>
    </main>
  );
}
