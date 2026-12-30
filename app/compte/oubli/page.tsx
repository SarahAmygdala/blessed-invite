import type { Metadata, Viewport } from 'next';
import { ForgotForm } from '@/components/account/ResetForms';

export const viewport: Viewport = { width: 'device-width', initialScale: 1, themeColor: '#171310' };
export const metadata: Metadata = { title: 'Mot de passe oublié — Blessed Invite', robots: { index: false, follow: false } };

export default function ForgotPage() {
  return <ForgotForm />;
}
