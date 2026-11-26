import type { Metadata } from 'next';
import Link from 'next/link';
import { ResetForm } from '@/components/account/ResetForms';
import '@/components/account/auth.css';

export const metadata: Metadata = { title: 'Nouveau mot de passe — Blessed Invite', robots: { index: false, follow: false }, referrer: 'no-referrer' };

export default async function ResetPage({ searchParams }: { searchParams: Promise<{ t?: string }> }) {
  const { t } = await searchParams;
  if (!t) {
    return (
      <div className="au-page">
        <div className="au-card">
          <h1>Lien incomplet</h1>
          <p className="au-lead">Ouvrez le lien reçu par e-mail, ou refaites une demande.</p>
          <Link href="/compte/oubli">Mot de passe oublié</Link>
        </div>
      </div>
    );
  }
  return <ResetForm token={t} />;
}
