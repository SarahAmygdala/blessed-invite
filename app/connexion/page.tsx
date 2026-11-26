import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { currentAccount } from '@/lib/accounts';
import AuthCard from '@/components/account/AuthCard';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Connexion — Blessed Invite', robots: { index: false, follow: false } };

/** Connexion au compte client (e-mail + mot de passe) : mène à « Mes événements ». */
export default async function LoginPage() {
  if (await currentAccount()) redirect('/espace');
  return <AuthCard mode="login" redirectTo="/espace" />;
}
