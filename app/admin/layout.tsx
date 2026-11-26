import { isDemoMode, store } from '@/lib/store';
import AdminShell from './AdminShell';
import './admin.css';
import './payments.css';

export const metadata = { title: 'Admin — Blessed Invite', robots: { index: false } };
export const dynamic = 'force-dynamic';

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  // Nombre de commandes à traiter, affiché dans le menu
  const newOrders = (await store.listOrders().catch(() => [])).filter((o) => o.status === 'new').length;
  return (
    <AdminShell newOrders={newOrders} demo={isDemoMode}>
      {children}
    </AdminShell>
  );
}
