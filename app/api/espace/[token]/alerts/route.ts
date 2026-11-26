import { NextResponse } from 'next/server';
import { store } from '@/lib/store';
import { getClientEvent } from '@/lib/espace';
import type { EventRecord } from '@/lib/types';

/** Le client active ou coupe ses alertes e-mail : { enabled: boolean } */
export async function PATCH(req: Request, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const event = await getClientEvent(token);
  if (!event) return NextResponse.json({ error: 'Lien invalide.' }, { status: 404 });
  if (event.isDemo) return NextResponse.json({ error: 'Espace de démonstration : les réglages ne sont pas enregistrés.' }, { status: 403 });

  const body = await req.json().catch(() => ({}));
  // L'adresse est celle du compte (elle relie l'événement au compte) : le client ne règle ici que l'activation
  const patch: Partial<EventRecord> = {};
  if (typeof body.enabled === 'boolean') patch.emailAlerts = body.enabled;
  await store.updateEvent(event.id, patch);
  return NextResponse.json({ ok: true });
}
