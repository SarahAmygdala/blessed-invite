import { NextResponse } from 'next/server';
import { store } from '@/lib/store';
import type { EventContent, EventRecord } from '@/lib/types';
import { applyInvitationForm } from '@/lib/invitation-form';
import { TEMPLATE_META } from '@/lib/template-meta';
import { EMAIL_RE } from '@/lib/email';

/** Publier / dépublier une invitation, ou remplacer son contenu (éditeur avancé). */
export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await req.json().catch(() => ({}));
  const patch: Partial<EventRecord> = {};

  if (body.status === 'draft' || body.status === 'live') patch.status = body.status;

  // Formulaire visuel (même formulaire que l'espace client, avec les champs réservés à l'admin)
  if (body.form !== undefined) {
    const current = await store.getEvent(id);
    if (!current) return NextResponse.json({ error: 'Événement introuvable' }, { status: 404 });
    const result = applyInvitationForm(current.content, body.form, { admin: true });
    if ('error' in result) return NextResponse.json(result, { status: 400 });
    patch.content = result.content;
    if (typeof body.template === 'string' && body.template in TEMPLATE_META) patch.template = body.template;
  }

  if (body.content !== undefined) {
    const c = body.content as EventContent;
    const valid =
      c &&
      Array.isArray(c.hosts) &&
      c.hosts.length > 0 &&
      typeof c.headline === 'string' &&
      typeof c.date === 'string' &&
      !Number.isNaN(new Date(c.date).getTime()) &&
      Array.isArray(c.program) &&
      c.venue &&
      typeof c.venue.name === 'string';
    if (!valid) return NextResponse.json({ error: 'Contenu invalide : hosts, headline, date, program et venue sont obligatoires.' }, { status: 400 });
    patch.content = c;
  }

  // Alertes e-mail du client
  if (typeof body.clientEmail === 'string') {
    const email = body.clientEmail.trim().slice(0, 160);
    if (email && !EMAIL_RE.test(email)) return NextResponse.json({ error: 'Adresse e-mail invalide.' }, { status: 400 });
    patch.clientEmail = email || undefined;
  }
  if (typeof body.emailAlerts === 'boolean') patch.emailAlerts = body.emailAlerts;

  const before = patch.status ? await store.getEvent(id) : null;
  const event = await store.updateEvent(id, patch);
  if (!event) return NextResponse.json({ error: 'Événement introuvable' }, { status: 404 });

  // La commande liée suit la publication : publiée = « Livrée », repassée en brouillon = « En création »
  let orderStatus: string | undefined;
  if (patch.status && before && before.status !== patch.status && event.orderId) {
    const order = await store.getOrder(event.orderId);
    if (order && order.status !== 'cancelled') {
      if (patch.status === 'live' && order.status !== 'delivered') {
        await store.updateOrder(order.id, { status: 'delivered', deliveredAt: new Date().toISOString() });
        orderStatus = 'delivered';
      } else if (patch.status === 'draft' && order.status === 'delivered') {
        await store.updateOrder(order.id, { status: 'in_progress', deliveredAt: undefined });
        orderStatus = 'in_progress';
      }
    }
  }
  return NextResponse.json({ ok: true, orderStatus });
}
