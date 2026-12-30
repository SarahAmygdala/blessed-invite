import type { Metadata, Viewport } from 'next';
import Link from 'next/link';
import { ResetForm } from '@/components/account/ResetForms';
import AuthShell from '@/components/account/AuthShell';

export const viewport: Viewport = { width: 'device-width', initialScale: 1, themeColor: '#171310' };
export const metadata: Metadata = { title: 'Nouveau mot de passe — Blessed Invite', robots: { index: false, follow: false }, referrer: 'no-referrer' };

export default async function ResetPage({ searchParams }: { searchParams: Promise<{ t?: string }> }) {
  const { t } = await searchParams;
  if (!t) {
    return (
      <AuthShell>
        <div className="au-form">
          <h1>Lien incomplet</h1>
          <p className="au-lead">Ouvrez le lien reçu par e‑mail, ou refaites une demande.</p>
          <Link href="/compte/oubli" className="au-submit">
            Demander un nouveau lien
          </Link>
        </div>
      </AuthShell>
    );
  }
  return <ResetForm token={t} />;
}
