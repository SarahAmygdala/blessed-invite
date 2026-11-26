import type { Metadata } from 'next';
import { ForgotForm } from '@/components/account/ResetForms';

export const metadata: Metadata = { title: 'Mot de passe oublié — Blessed Invite', robots: { index: false, follow: false } };

export default function ForgotPage() {
  return <ForgotForm />;
}
