import { NextResponse } from 'next/server';
import { store } from '@/lib/store';
import { ORDER_STATUS_LABELS } from '@/lib/orders';
import type { Order, OrderStatus } from '@/lib/types';
import { isPaid } from '@/lib/order-labels';
import { todayMG } from '@/lib/payments';

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await req.json().catch(() => ({}));
  if (!(body.status in ORDER_STATUS_LABELS)) return NextResponse.json({ error: 'Statut invalide' }, { status: 400 });
  const current = await store.getOrder(id);
  if (!current) return NextResponse.json({ error: 'Commande introuvable' }, { status: 404 });
  const status = body.status as OrderStatus;
  const patch: Partial<Order> = { status };
  // Passée « payée » depuis le menu, sans versement saisi : on retient la date du jour comme date de paiement
  if (isPaid(status) && !current.payments?.length && !current.paidAt) patch.paidAt = todayMG();
  if (!isPaid(status) && !current.payments?.length) patch.paidAt = undefined;
  await store.updateOrder(id, patch);
  return NextResponse.json({ ok: true });
}
