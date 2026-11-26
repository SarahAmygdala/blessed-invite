import { NextResponse } from 'next/server';
import { store } from '@/lib/store';
import { eventFromOrder } from '@/lib/orders';

/** Crée le brouillon d'invitation à partir d'une commande. */
export async function POST(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const order = await store.getOrder(id);
  if (!order) return NextResponse.json({ error: 'Commande introuvable' }, { status: 404 });
  if (order.eventId) return NextResponse.json({ eventId: order.eventId });

  const event = await store.createEvent(eventFromOrder(order));
  await store.updateOrder(order.id, {
    eventId: event.id,
    status: order.status === 'new' || order.status === 'confirmed' || order.status === 'paid' ? 'in_progress' : order.status,
  });
  return NextResponse.json({ eventId: event.id });
}
