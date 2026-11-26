import { NextResponse } from 'next/server';
import { store } from '@/lib/store';
import { newId } from '@/lib/tokens';
import { formatAr } from '@/lib/plans';
import { sumPayments, todayMG } from '@/lib/payments';
import type { Order, Payment } from '@/lib/types';

type Ctx = { params: Promise<{ id: string }> };
const bad = (error: string, status = 400) => NextResponse.json({ error }, { status });

/** Met à jour la date de paiement complet et le statut après un ajout ou une suppression de versement. */
function settle(order: Order, payments: Payment[]): Partial<Order> {
  const paid = sumPayments({ payments });
  const full = paid >= order.total;
  const patch: Partial<Order> = { payments, paidAt: full ? payments[payments.length - 1]?.at : undefined };
  if (full && (order.status === 'new' || order.status === 'confirmed')) patch.status = 'paid';
  // Une avance confirme la commande
  else if (!full && paid > 0 && order.status === 'new') patch.status = 'confirmed';
  // Un versement retiré : la commande n'est plus « Payée »
  else if (!full && order.status === 'paid') patch.status = 'confirmed';
  return patch;
}

/** Enregistre un versement : { amount, at (AAAA-MM-JJ), method?, note? } */
export async function POST(req: Request, { params }: Ctx) {
  const { id } = await params;
  const order = await store.getOrder(id);
  if (!order) return bad('Commande introuvable', 404);
  if (order.status === 'cancelled') return bad('Cette commande est annulée.');

  const body = await req.json().catch(() => ({}));
  const amount = Math.round(Number(body.amount));
  if (!Number.isFinite(amount) || amount <= 0) return bad('Indiquez un montant supérieur à 0.');
  const remaining = order.total - sumPayments(order);
  if (remaining <= 0) return bad('Cette commande est déjà entièrement payée.');
  if (amount > remaining) return bad(`Le montant dépasse le reste à payer (${formatAr(remaining)}).`);

  const at = String(body.at ?? '');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(at) || Number.isNaN(new Date(at).getTime())) return bad('Date de paiement invalide.');
  if (at > todayMG()) return bad('La date de paiement ne peut pas être dans le futur.');

  const payment: Payment = {
    id: newId(),
    amount,
    at,
    method: typeof body.method === 'string' && body.method.trim() ? body.method.trim().slice(0, 40) : undefined,
    note: typeof body.note === 'string' && body.note.trim() ? body.note.trim().slice(0, 200) : undefined,
    createdAt: new Date().toISOString(),
  };
  const payments = [...(order.payments ?? []), payment].sort((a, b) => a.at.localeCompare(b.at) || a.createdAt.localeCompare(b.createdAt));
  const patch = settle(order, payments);
  await store.updateOrder(id, patch);
  return NextResponse.json({ ok: true, full: !!patch.paidAt, status: patch.status ?? order.status });
}

/** Supprime un versement saisi par erreur : ?pid=<id du versement> */
export async function DELETE(req: Request, { params }: Ctx) {
  const { id } = await params;
  const order = await store.getOrder(id);
  if (!order) return bad('Commande introuvable', 404);
  const pid = new URL(req.url).searchParams.get('pid');
  const payments = (order.payments ?? []).filter((p) => p.id !== pid);
  if (payments.length === (order.payments ?? []).length) return bad('Versement introuvable', 404);
  await store.updateOrder(id, settle(order, payments));
  return NextResponse.json({ ok: true });
}
